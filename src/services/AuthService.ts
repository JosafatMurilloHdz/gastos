import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import QuickCrypto from 'react-native-quick-crypto';
import { constantTimeEqual } from '../utils/crypto';

export const PIN_LENGTH = 6;

const KEY_PIN_SALT = 'auth.pin.salt';
const KEY_PIN_HASH = 'auth.pin.hash';
const KEY_BIOMETRIC_ENABLED = 'auth.biometric.enabled';
const KEY_PIN_ATTEMPTS = 'auth.pin.attempts';
// VUL-018: legacy. La nueva implementación usa `KEY_PIN_FIRST_LOCKOUT`
// (timestamp del PRIMER lockout) y deriva el tiempo restante
// dinámicamente desde `attempts`. Este queda solo para backward
// compat de usuarios con lockouts activos antes de este cambio.
const KEY_PIN_LOCKED_UNTIL = 'auth.pin.lockedUntil';
// VUL-018: timestamp del PRIMER lockout. Ancla la duración
// acumulada de todos los lockouts posteriores. Resistente a
// clock-skew porque el timestamp ya está en el pasado.
const KEY_PIN_FIRST_LOCKOUT = 'auth.pin.firstLockout';

// VUL-008: parámetros PBKDF2 para hashear el PIN. Iteraciones según
// OWASP 2023 Password Storage Cheat Sheet. Genera ~100ms por hash
// en hardware medio (vs <1ms con SHA-256 simple), lo que reduce la
// velocidad de cracking offline de ~10⁹/s a ~10⁹/600000 ≈ 1666/s.
// Para un PIN de 6 dígitos (~10⁶ combinaciones) el espacio efectivo
// de ataque es ~10 minutos en GPU, pero solo si el atacante
// extrajo el hash Y el salt (root + bypass SecureStore).
const PBKDF2_ITERATIONS = 600_000;
const PBKDF2_KEYLEN = 32;
const PBKDF2_DIGEST = 'sha256';

/**
 * Formato del valor guardado en `KEY_PIN_HASH`. VUL-008:
 *
 *   `pbkdf2-600000$<saltB64>$<hashB64>`  → PIN hasheado con PBKDF2.
 *   `sha256$<saltHex>$<hashHex>`         → Legacy: SHA-256 simple
 *                                          (PINs creados antes de
 *                                          esta versión).
 *
 * `verifyPin` detecta el prefijo y usa el algoritmo correspondiente.
 * `setPin` siempre usa PBKDF2 (los legacy se migran silenciosamente
 * al próximo `changePin` o `disableWithPin`/`setPin`).
 */
type StoredHashKind = 'pbkdf2' | 'sha256';

interface ParsedStoredHash {
  kind: StoredHashKind;
  iterations?: number; // solo PBKDF2
  salt: string;
  hash: string;
}

function parseStoredHash(value: string): ParsedStoredHash | null {
  if (value.startsWith('pbkdf2-')) {
    // Formato: pbkdf2-600000$<saltB64>$<hashB64>
    const rest = value.slice('pbkdf2-'.length);
    const [iterStr, salt, hash] = rest.split('$');
    if (!iterStr || !salt || !hash) return null;
    const iterations = Number.parseInt(iterStr, 10);
    if (!Number.isFinite(iterations) || iterations < 1000) return null;
    return { kind: 'pbkdf2', iterations, salt, hash };
  }
  if (value.startsWith('sha256$')) {
    // Formato legacy: sha256$<saltHex>$<hashHex>
    const rest = value.slice('sha256$'.length);
    const [salt, hash] = rest.split('$');
    if (!salt || !hash) return null;
    return { kind: 'sha256', salt, hash };
  }
  // Pre-VUL-008: valor raw = hash hex de SHA-256. El salt vivía
  // en `KEY_PIN_SALT` separado. El caller (verifyPin) sabe cómo
  // recuperar el salt en este caso.
  return null;
}

function encodePbkdf2StoredHash(
  iterations: number,
  saltB64: string,
  hashB64: string,
): string {
  return `pbkdf2-${iterations}$${saltB64}$${hashB64}`;
}

/**
 * VUL-018: duración acumulada del lockout según el número de
 * intentos fallidos. A partir de `MAX_PIN_ATTEMPTS = 5`, cada
 * intento adicional extiende el lockout. El último valor
 * (1800s = 30m) se mantiene como clamp para cualquier lockout
 * posterior.
 */
function cumulativeLockoutMs(attempts: number): number {
  if (attempts <= MAX_PIN_ATTEMPTS) return 0;
  const lockoutCount = attempts - MAX_PIN_ATTEMPTS;
  let total = 0;
  for (let i = 0; i < lockoutCount; i++) {
    const idx = Math.min(i, LOCKOUT_DURATIONS_MS.length - 1);
    total += LOCKOUT_DURATIONS_MS[idx]!;
  }
  return total;
}

/**
 * Umbrales del rate-limiting del PIN (AGENTS.md §4.10 + PENDIENTES VUL-1).
 *
 * - `MAX_PIN_ATTEMPTS` intentos fallidos seguidos disparan un lockout.
 * - Las duraciones crecen progresivamente: 30s, 1m, 5m, 30m. Luego se
 *   mantiene en 30m (clamp al último valor del arreglo).
 * - El `attempts` counter NO se resetea al disparar el lockout, solo al
 *   ingresar el PIN correcto. Esto permite que la fórmula
 *   `LOCKOUT_DURATIONS_MS[attempts - MAX_PIN_ATTEMPTS]` crezca: el
 *   primer lockout usa el índice 0 (30s), el segundo el 1 (1m), etc.
 *   Si se resetease a 0, todos los lockouts serían de 30s.
 */
export const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_DURATIONS_MS = [30_000, 60_000, 300_000, 1_800_000] as const;

export class PinLockedError extends Error {
  constructor(public remainingMs: number) {
    const seconds = Math.max(1, Math.ceil(remainingMs / 1000));
    super(`Demasiados intentos. Espera ${seconds} segundos.`);
    this.name = 'PinLockedError';
  }
}

export interface PinLockoutState {
  /** true si el PIN está bloqueado y no se puede intentar. */
  locked: boolean;
  /** Milisegundos restantes del lockout actual (0 si no está bloqueado). */
  remainingMs: number;
  /** Intentos fallidos consecutivos desde el último PIN correcto. */
  attempts: number;
  /** Cuántos intentos más antes de aplicar el próximo lockout. */
  attemptsRemaining: number;
}

export type BiometricKind = 'fingerprint' | 'face' | 'iris' | 'unknown';

export interface BiometricCapability {
  available: boolean;
  kind: BiometricKind;
}

export type PinState = 'absent' | 'inconsistent' | 'present';

const WEAK_PINS = [
  '123456', '654321', '111111', '000000', '123123',
  '222222', '333333', '444444', '555555', '666666',
  '777777', '888888', '999999', '112233', '987654',
];

export function isTrivialPin(pin: string): boolean {
  if (WEAK_PINS.includes(pin)) return true;
  if (/^(\d)\1{5}$/.test(pin)) return true; // Todos iguales
  return false;
}

async function generateSaltHex(): Promise<string> {
  // VUL-008: 32 bytes (256 bits) para PBKDF2. Más entropía que los
  // 16 bytes legacy, que eran suficientes para SHA-256 pero
  // inadecuados para algoritmos con factor de trabajo alto.
  const bytes = await Crypto.getRandomBytesAsync(32);
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

function bytesToBase64(bytes: Uint8Array): string {
  // Implementación base64 estándar sin Buffer (compatibilidad
  // con React Native sin @types/node).
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!;
    const b1 = i + 1 < bytes.length ? bytes[i + 1]! : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2]! : 0;
    out += chars[b0 >> 2];
    out += chars[((b0 & 0x03) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? chars[((b1 & 0x0f) << 2) | (b2 >> 6)] : '=';
    out += i + 2 < bytes.length ? chars[b2 & 0x3f] : '=';
  }
  return out;
}

function base64ToBytes(b64: string): Uint8Array {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup: Record<string, number> = {};
  for (let i = 0; i < chars.length; i++) lookup[chars[i]!] = i;
  const clean = b64.replace(/=+$/, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let j = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = lookup[clean[i]!] ?? 0;
    const c1 = lookup[clean[i + 1]!] ?? 0;
    const c2 = i + 2 < clean.length ? lookup[clean[i + 2]!] ?? 0 : 0;
    const c3 = i + 3 < clean.length ? lookup[clean[i + 3]!] ?? 0 : 0;
    out[j++] = (c0 << 2) | (c1 >> 4);
    if (i + 2 < clean.length) out[j++] = ((c1 & 0x0f) << 4) | (c2 >> 2);
    if (i + 3 < clean.length) out[j++] = ((c2 & 0x03) << 6) | c3;
  }
  return out;
}

function stringToBytes(s: string): Uint8Array {
  // Convierte un string UTF-8 a bytes manualmente (sin Buffer).
  const out: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c < 0x80) {
      out.push(c);
    } else if (c < 0x800) {
      out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else {
      out.push(
        0xe0 | (c >> 12),
        0x80 | ((c >> 6) & 0x3f),
        0x80 | (c & 0x3f),
      );
    }
  }
  return new Uint8Array(out);
}

/**
 * VUL-008: hashea el PIN con PBKDF2-SHA256 (600k iter). Devuelve
 * el string con el formato canónico que se guarda en
 * `KEY_PIN_HASH` (incluye iterations + salt + hash).
 */
async function hashPinWithPbkdf2(pin: string): Promise<string> {
  const saltBytes = await Crypto.getRandomBytesAsync(32);
  const pinBytes = stringToBytes(pin);
  const derivedKey = QuickCrypto.pbkdf2Sync(
    pinBytes,
    saltBytes,
    PBKDF2_ITERATIONS,
    PBKDF2_KEYLEN,
    PBKDF2_DIGEST,
  );
  // Codificamos salt y hash en base64 (codifica binario en ASCII
  // imprimible; el `:` no aparece en base64 estándar, por lo que
  // el split por `$` en parseStoredHash es seguro).
  const saltB64 = bytesToBase64(saltBytes);
  const hashB64 = bytesToBase64(derivedKey);
  return encodePbkdf2StoredHash(PBKDF2_ITERATIONS, saltB64, hashB64);
}

async function verifyPbkdf2Hash(
  pin: string,
  parsed: ParsedStoredHash,
): Promise<boolean> {
  if (!parsed.iterations) return false;
  const saltBytes = base64ToBytes(parsed.salt);
  const pinBytes = stringToBytes(pin);
  const derivedKey = QuickCrypto.pbkdf2Sync(
    pinBytes,
    saltBytes,
    parsed.iterations,
    PBKDF2_KEYLEN,
    PBKDF2_DIGEST,
  );
  const expectedBytes = base64ToBytes(parsed.hash);
  // constantTimeEqual espera strings hex; convertimos ambos a hex.
  const actualHex = bytesToHex(derivedKey);
  const expectedHex = bytesToHex(expectedBytes);
  return constantTimeEqual(actualHex, expectedHex);
}

async function verifyLegacySha256Hash(
  pin: string,
  saltHex: string,
  hashHex: string,
): Promise<boolean> {
  const computed = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${saltHex}:${pin}`,
  );
  return constantTimeEqual(computed, hashHex);
}

function mapBiometricKind(
  types: LocalAuthentication.AuthenticationType[],
): BiometricKind {
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return 'face';
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return 'fingerprint';
  }
  if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
    return 'iris';
  }
  return 'unknown';
}

export function getBiometricLabel(kind: BiometricKind): string {
  switch (kind) {
    case 'face':
      return 'Face ID';
    case 'fingerprint':
      return 'Huella';
    case 'iris':
      return 'Iris';
    default:
      return 'Biometría';
  }
}

export const AuthService = {
  async getPinState(): Promise<PinState> {
    const [salt, hash] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_SALT),
      SecureStore.getItemAsync(KEY_PIN_HASH),
    ]);

    if (!hash && !salt) return 'absent';
    
    if (hash) {
      const parsed = parseStoredHash(hash);
      if (parsed) return 'present'; // Formato v2 (pbkdf2) o v1 (sha256 formatado)
      if (salt) return 'present'; // Formato raw legacy
      return 'inconsistent'; // Hash crudo pero sin salt
    }

    return 'inconsistent'; // Tiene salt pero no hash
  },

  async getBiometricCapability(): Promise<BiometricCapability> {
    try {
      const [hasHardware, isEnrolled, types] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);
      const available = hasHardware && isEnrolled && types.length > 0;
      return { available, kind: mapBiometricKind(types) };
    } catch {
      return { available: false, kind: 'unknown' };
    }
  },

  async isBiometricEnabled(): Promise<boolean> {
    const value = await SecureStore.getItemAsync(KEY_BIOMETRIC_ENABLED);
    return value === '1';
  },

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(
      KEY_BIOMETRIC_ENABLED,
      enabled ? '1' : '0',
    );
  },

  async setPin(pin: string): Promise<void> {
    if (pin.length !== PIN_LENGTH || !/^\d+$/.test(pin)) {
      throw new Error(`El PIN debe ser de ${PIN_LENGTH} dígitos numéricos`);
    }
    if (isTrivialPin(pin)) {
      throw new Error('PIN demasiado débil. Usa una combinación menos predecible.');
    }
    // VUL-008: a partir de esta versión, todos los PINs nuevos se
    // hashean con PBKDF2-SHA256 (600k iter). El salt y el hash
    // viven juntos en `KEY_PIN_HASH` con el prefijo `pbkdf2-…`.
    // El campo `KEY_PIN_SALT` queda obsoleto pero se mantiene
    // (vacío o con basura) para no romper la lectura de hashes
    // legacy hasta el próximo `clearPin`.
    const stored = await hashPinWithPbkdf2(pin);
    await SecureStore.setItemAsync(KEY_PIN_HASH, stored);
    await SecureStore.deleteItemAsync(KEY_PIN_SALT);
    // Resetear el rate-limiting al crear un PIN nuevo: un usuario legítimo
    // que acaba de configurar su PIN no debería arrastrar lockouts previos.
    await this.resetLockoutState();
  },

  /**
   * Lee el estado de rate-limiting desde SecureStore. NO consulta la red ni
   * toca SQLite (PENDIENTES VUL-1: defensa contra fuerza bruta local).
   *
   * VUL-018: la duración del lockout se calcula dinámicamente desde
   * `firstLockout` y `attempts`, no desde un timestamp absoluto.
   * Esto es resistente a `Date.now()` modificado por el usuario:
   *  - Rewind: `now < firstLockout + cumulative` → sigue bloqueado
   *    (el timestamp `firstLockout` ya está en el pasado).
   *  - Advance: `now > firstLockout + cumulative` → desbloqueado antes
   *    de tiempo (aceptable; no expone datos críticos, solo relaja el
   *    rate-limit).
   *
   * Backward compat: si el usuario tiene `KEY_PIN_LOCKED_UNTIL` (legacy)
   * pero no `KEY_PIN_FIRST_LOCKOUT`, derivamos el `firstLockout`
   * para que el lockout actual mantenga el tiempo restante.
   */
  async getLockoutState(): Promise<PinLockoutState> {
    const [attemptsStr, firstLockoutStr, legacyLockedUntilStr] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_ATTEMPTS),
      SecureStore.getItemAsync(KEY_PIN_FIRST_LOCKOUT),
      SecureStore.getItemAsync(KEY_PIN_LOCKED_UNTIL),
    ]);
    const attemptsRaw = parseInt(attemptsStr ?? '', 10);
    const attempts = Number.isFinite(attemptsRaw) ? attemptsRaw : 0;
    const firstLockoutRaw = parseInt(firstLockoutStr ?? '', 10);
    const firstLockout = Number.isFinite(firstLockoutRaw) ? firstLockoutRaw : 0;
    const legacyRaw = parseInt(legacyLockedUntilStr ?? '', 10);
    const legacyLockedUntil = Number.isFinite(legacyRaw) ? legacyRaw : 0;

    // No hay lockout si los intentos están bajo el umbral.
    if (attempts <= MAX_PIN_ATTEMPTS) {
      return {
        locked: false,
        remainingMs: 0,
        attempts,
        attemptsRemaining: Math.max(0, MAX_PIN_ATTEMPTS - attempts),
      };
    }

    // Calcular la duración acumulada según el número de lockouts.
    const cumulative = cumulativeLockoutMs(attempts);

    // Backward compat: derivar firstLockout desde legacyLockedUntil
    // (legacy guardaba `now + duration` en cada lockout; derivamos
    // el start implícito).
    let effectiveFirstLockout = firstLockout;
    if (firstLockout === 0 && legacyLockedUntil > 0) {
      effectiveFirstLockout = legacyLockedUntil - cumulative;
    }

    // Estado inconsistente (attempts > MAX pero sin anchor). Por
    // seguridad, tratar como locked y forzar al usuario a esperar
    // la duración acumulada desde "ahora".
    if (effectiveFirstLockout === 0) {
      return {
        locked: true,
        remainingMs: cumulative,
        attempts,
        attemptsRemaining: 0,
      };
    }

    const elapsed = Date.now() - effectiveFirstLockout;
    // Math.max garantiza que un rewind (elapsed < 0) trate al
    // usuario como aún bloqueado.
    const remainingMs = Math.max(0, cumulative - elapsed);
    return {
      locked: remainingMs > 0,
      remainingMs,
      attempts,
      attemptsRemaining: 0,
    };
  },

  async resetLockoutState(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_PIN_ATTEMPTS),
      SecureStore.deleteItemAsync(KEY_PIN_FIRST_LOCKOUT),
      SecureStore.deleteItemAsync(KEY_PIN_LOCKED_UNTIL),
    ]);
  },

  /**
   * Registra un intento fallido: incrementa `attempts` y, si alcanza el
   * umbral, dispara un lockout.
   *
   * VUL-018: en vez de escribir un `lockedUntil` absoluto, ancla
   * el PRIMER lockout a `Date.now()` y la duración acumulada se
   * calcula dinámicamente en `getLockoutState` a partir de
   * `attempts`. Esto es resistente a clock-skew.
   */
  async recordFailedAttempt(): Promise<void> {
    const current = await this.getLockoutState();
    const newAttempts = current.attempts + 1;
    // Solo se ancla el primer lockout. Los siguientes comparten el
    // mismo anchor y la duración crece vía `cumulativeLockoutMs`.
    if (newAttempts === MAX_PIN_ATTEMPTS + 1) {
      await SecureStore.setItemAsync(
        KEY_PIN_FIRST_LOCKOUT,
        String(Date.now()),
      );
      // Limpiar la key legacy: ya no la necesitamos.
      await SecureStore.deleteItemAsync(KEY_PIN_LOCKED_UNTIL);
    }
    await SecureStore.setItemAsync(KEY_PIN_ATTEMPTS, String(newAttempts));
  },

  async verifyPin(pin: string): Promise<boolean> {
    // Antes de comparar el hash, chequear lockout. Si está bloqueado, no
    // gastar CPU en hashear ni permitir el intento.
    const lockoutState = await this.getLockoutState();
    if (lockoutState.locked) {
      throw new PinLockedError(lockoutState.remainingMs);
    }

    const [legacySalt, expectedStored] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_SALT),
      SecureStore.getItemAsync(KEY_PIN_HASH),
    ]);
    if (!expectedStored) return false;

    // VUL-008: detectar el formato del hash y usar el algoritmo
    // correspondiente. Soporta 3 casos:
    //
    // 1. `pbkdf2-…` (PIN creado con la versión actual) → PBKDF2.
    // 2. `sha256$…` (formato legacy con salt+hash juntos) → SHA-256.
    // 3. Hash hex raw de 64 chars (formato legacy prefijo) → SHA-256
    //    con salt en `KEY_PIN_SALT` separado.
    const parsed = parseStoredHash(expectedStored);
    let ok: boolean;
    if (parsed?.kind === 'pbkdf2') {
      ok = await verifyPbkdf2Hash(pin, parsed);
    } else if (parsed?.kind === 'sha256') {
      ok = await verifyLegacySha256Hash(pin, parsed.salt, parsed.hash);
    } else if (legacySalt) {
      // Pre-VUL-008: hash raw en KEY_PIN_HASH, salt en KEY_PIN_SALT.
      // Sigue funcionando sin migrar al usuario. La migración
      // silenciosa ocurre en el próximo `setPin`/`changePin`/
      // `disableWithPin` (que borra KEY_PIN_SALT).
      ok = await verifyLegacySha256Hash(pin, legacySalt, expectedStored);
    } else {
      // Estado inconsistente: no hay salt legacy y el stored no
      // parsea. Fallar cerrado.
      ok = false;
    }
    if (ok) {
      // PIN correcto: limpiar contadores.
      await this.resetLockoutState();
    } else {
      await this.recordFailedAttempt();
    }
    return ok;
  },

  async changePin(currentPin: string, newPin: string): Promise<void> {
    const ok = await this.verifyPin(currentPin);
    if (!ok) {
      throw new Error('El PIN actual es incorrecto');
    }
    await this.setPin(newPin);
  },

  async disableWithPin(currentPin: string): Promise<void> {
    const ok = await this.verifyPin(currentPin);
    if (!ok) {
      throw new Error('El PIN actual es incorrecto');
    }
    await this.clearPin();
  },

  async clearPin(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_PIN_SALT),
      SecureStore.deleteItemAsync(KEY_PIN_HASH),
      SecureStore.deleteItemAsync(KEY_BIOMETRIC_ENABLED),
      SecureStore.deleteItemAsync(KEY_PIN_ATTEMPTS),
      SecureStore.deleteItemAsync(KEY_PIN_LOCKED_UNTIL),
    ]);
  },

  async authenticateWithBiometric(
    reason: string,
  ): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        cancelLabel: 'Usar PIN',
        disableDeviceFallback: true,
      });
      return result.success;
    } catch {
      return false;
    }
  },
};
