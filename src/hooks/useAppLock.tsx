import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { AuthService, PIN_LENGTH, type BiometricCapability } from '../services/AuthService';

export type LockStatus = 'loading' | 'noPin' | 'locked' | 'unlocked';

interface AppLockContextValue {
  status: LockStatus;
  biometric: BiometricCapability;
  isBiometricEnabled: boolean;
  completeSetup: (pin: string, enableBiometric: boolean) => Promise<void>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometric: () => Promise<boolean>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  changePin: (currentPin: string, newPin: string) => Promise<void>;
  disableLock: (currentPin: string) => Promise<void>;
}

const AppLockContext = createContext<AppLockContextValue | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): React.JSX.Element {
  const [status, setStatus] = useState<LockStatus>('loading');
  const [biometric, setBiometric] = useState<BiometricCapability>({
    available: false,
    kind: 'unknown',
  });
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const appState = useRef<AppStateStatus>(AppState.currentState);

  const initialize = useCallback(async () => {
    const [capability, hasPin, biometricFlag] = await Promise.all([
      AuthService.getBiometricCapability(),
      AuthService.hasPin(),
      AuthService.isBiometricEnabled(),
    ]);
    setBiometric(capability);
    setIsBiometricEnabled(biometricFlag);
    if (!hasPin) {
      setStatus('noPin');
    } else {
      setStatus('locked');
    }
  }, []);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      const wasActive = appState.current === 'active';
      appState.current = next;
      if (!wasActive) return;
      if (next === 'background' || next === 'inactive') {
        setStatus((current) => (current === 'unlocked' ? 'locked' : current));
      }
    });
    return () => subscription.remove();
  }, []);

  const completeSetup = useCallback(
    async (pin: string, enableBiometric: boolean) => {
      await AuthService.setPin(pin);
      if (biometric.available && enableBiometric) {
        await AuthService.setBiometricEnabled(true);
        setIsBiometricEnabled(true);
      } else {
        await AuthService.setBiometricEnabled(false);
        setIsBiometricEnabled(false);
      }
      setStatus('unlocked');
    },
    [biometric.available],
  );

  const unlockWithPin = useCallback(async (pin: string): Promise<boolean> => {
    if (pin.length !== PIN_LENGTH) return false;
    const ok = await AuthService.verifyPin(pin);
    if (ok) {
      setStatus('unlocked');
    }
    return ok;
  }, []);

  const unlockWithBiometric = useCallback(async (): Promise<boolean> => {
    if (!biometric.available) return false;
    const ok = await AuthService.authenticateWithBiometric('Desbloquear Gastos');
    if (ok) {
      setStatus('unlocked');
    }
    return ok;
  }, [biometric.available]);

  const setBiometricEnabledAction = useCallback(
    async (enabled: boolean) => {
      if (enabled && !biometric.available) {
        throw new Error('La biometría no está disponible en este dispositivo');
      }
      await AuthService.setBiometricEnabled(enabled);
      setIsBiometricEnabled(enabled);
    },
    [biometric.available],
  );

  const changePinAction = useCallback(
    async (currentPin: string, newPin: string) => {
      await AuthService.changePin(currentPin, newPin);
    },
    [],
  );

  const disableLockAction = useCallback(async (currentPin: string) => {
    await AuthService.disableWithPin(currentPin);
    setIsBiometricEnabled(false);
    setStatus('unlocked');
  }, []);

  const value = useMemo<AppLockContextValue>(
    () => ({
      status,
      biometric,
      isBiometricEnabled,
      completeSetup,
      unlockWithPin,
      unlockWithBiometric,
      setBiometricEnabled: setBiometricEnabledAction,
      changePin: changePinAction,
      disableLock: disableLockAction,
    }),
    [
      status,
      biometric,
      isBiometricEnabled,
      completeSetup,
      unlockWithPin,
      unlockWithBiometric,
      setBiometricEnabledAction,
      changePinAction,
      disableLockAction,
    ],
  );

  return (
    <AppLockContext.Provider value={value}>{children}</AppLockContext.Provider>
  );
}

export function useAppLock(): AppLockContextValue {
  const ctx = useContext(AppLockContext);
  if (!ctx) {
    throw new Error('useAppLock debe usarse dentro de un AuthProvider');
  }
  return ctx;
}
