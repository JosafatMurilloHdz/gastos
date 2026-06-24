import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { constantTimeEqual } from '../utils/crypto';

export const PIN_LENGTH = 6;

const KEY_PIN_SALT = 'auth.pin.salt';
const KEY_PIN_HASH = 'auth.pin.hash';
const KEY_BIOMETRIC_ENABLED = 'auth.biometric.enabled';
const KEY_PIN_ATTEMPTS = 'auth.pin.attempts';
const KEY_PIN_LOCKED_UNTIL = 'auth.pin.lockedUntil';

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

async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${pin}`,
  );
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
  async hasPin(): Promise<boolean> {
    const [salt, hash] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_SALT),
      SecureStore.getItemAsync(KEY_PIN_HASH),
    ]);
    return salt !== null && hash !== null;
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
    const salt = await generateSalt();
    const hash = await hashPin(pin, salt);
    await SecureStore.setItemAsync(KEY_PIN_SALT, salt);
    await SecureStore.setItemAsync(KEY_PIN_HASH, hash);
    // Resetear el rate-limiting al crear un PIN nuevo: un usuario legítimo
    // que acaba de configurar su PIN no debería arrastrar lockouts previos.
    await this.resetLockoutState();
  },

  /**
   * Lee el estado de rate-limiting desde SecureStore. NO consulta la red ni
   * toca SQLite (PENDIENTES VUL-1: defensa contra fuerza bruta local).
   */
  async getLockoutState(): Promise<PinLockoutState> {
    const [attemptsStr, lockedUntilStr] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_ATTEMPTS),
      SecureStore.getItemAsync(KEY_PIN_LOCKED_UNTIL),
    ]);
    const attempts = attemptsStr ? parseInt(attemptsStr, 10) : 0;
    const lockedUntil = lockedUntilStr ? parseInt(lockedUntilStr, 10) : 0;
    const remainingMs = lockedUntil > 0 ? Math.max(0, lockedUntil - Date.now()) : 0;
    return {
      locked: remainingMs > 0,
      remainingMs,
      attempts: Number.isFinite(attempts) ? attempts : 0,
      attemptsRemaining: Math.max(0, MAX_PIN_ATTEMPTS - (Number.isFinite(attempts) ? attempts : 0)),
    };
  },

  async resetLockoutState(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_PIN_ATTEMPTS),
      SecureStore.deleteItemAsync(KEY_PIN_LOCKED_UNTIL),
    ]);
  },

  /**
   * Registra un intento fallido: incrementa `attempts` y, si alcanza el
   * umbral, dispara un lockout con duración progresiva.
   *
   * Importante: NO resetea `attempts` al disparar el lockout. Solo se
   * resetea con un PIN correcto (`verifyPin` con match → `resetLockoutState`)
   * o con un cambio de PIN (`setPin`). Esto es lo que permite que la
   * fórmula `LOCKOUT_DURATIONS_MS[attempts - MAX_PIN_ATTEMPTS]` escale
   * progresivamente: cada lockout consume un índice más del arreglo.
   */
  async recordFailedAttempt(): Promise<void> {
    const current = await this.getLockoutState();
    const newAttempts = current.attempts + 1;
    if (newAttempts >= MAX_PIN_ATTEMPTS) {
      const idx = Math.min(
        newAttempts - MAX_PIN_ATTEMPTS,
        LOCKOUT_DURATIONS_MS.length - 1,
      );
      const duration = LOCKOUT_DURATIONS_MS[idx]!;
      const lockedUntil = Date.now() + duration;
      await SecureStore.setItemAsync(KEY_PIN_LOCKED_UNTIL, String(lockedUntil));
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

    const [salt, expectedHash] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_SALT),
      SecureStore.getItemAsync(KEY_PIN_HASH),
    ]);
    if (!salt || !expectedHash) return false;
    const actualHash = await hashPin(pin, salt);
    // VUL-2: comparación constant-time para evitar ataques de temporización
    // sobre el hash del PIN. En la práctica el acceso a SecureStore domina
    // la latencia, pero `constantTimeEqual` es la práctica correcta.
    const ok = constantTimeEqual(actualHash, expectedHash);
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
