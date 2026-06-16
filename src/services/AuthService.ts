import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

export const PIN_LENGTH = 6;

const KEY_PIN_SALT = 'auth.pin.salt';
const KEY_PIN_HASH = 'auth.pin.hash';
const KEY_BIOMETRIC_ENABLED = 'auth.biometric.enabled';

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
  },

  async verifyPin(pin: string): Promise<boolean> {
    const [salt, expectedHash] = await Promise.all([
      SecureStore.getItemAsync(KEY_PIN_SALT),
      SecureStore.getItemAsync(KEY_PIN_HASH),
    ]);
    if (!salt || !expectedHash) return false;
    const actualHash = await hashPin(pin, salt);
    return actualHash === expectedHash;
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
