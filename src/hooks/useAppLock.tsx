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
import {
  AuthService,
  MAX_PIN_ATTEMPTS,
  PIN_LENGTH,
  PinLockedError,
  type BiometricCapability,
  type PinLockoutState,
} from '../services/AuthService';

export type LockStatus = 'loading' | 'noPin' | 'inconsistentPin' | 'locked' | 'unlocked';

interface AppLockContextValue {
  status: LockStatus;
  biometric: BiometricCapability;
  isBiometricEnabled: boolean;
  lockout: PinLockoutState;
  refreshLockout: () => Promise<void>;
  completeSetup: (pin: string, enableBiometric: boolean) => Promise<void>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometric: () => Promise<boolean>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  changePin: (currentPin: string, newPin: string) => Promise<void>;
  disableLock: (currentPin: string) => Promise<void>;
  forceClearLock: () => Promise<void>;
  /**
   * Suprime una única vez el bloqueo por paso a `background` cuando la app
   * lanza un intent del SO (ej. Ajustes de fuentes desconocidas o instalador APK).
   * Expira automáticamente tras `ttlMs` (default 120s) para no debilitar el bloqueo.
   */
  suppressNextBackgroundLockOnce: (ttlMs?: number) => void;
}

const AppLockContext = createContext<AppLockContextValue | null>(null);

const INITIAL_LOCKOUT: PinLockoutState = {
  locked: false,
  remainingMs: 0,
  attempts: 0,
  attemptsRemaining: MAX_PIN_ATTEMPTS,
};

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
  const [lockout, setLockout] = useState<PinLockoutState>(INITIAL_LOCKOUT);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const suppressBackgroundLockUntil = useRef<number>(0);

  const suppressNextBackgroundLockOnce = useCallback((ttlMs = 120_000) => {
    suppressBackgroundLockUntil.current = Date.now() + Math.max(1_000, ttlMs);
  }, []);

  const refreshLockout = useCallback(async () => {
    const next = await AuthService.getLockoutState();
    setLockout(next);
  }, []);

  // BUG-6: re-leer la capacidad de biometría y la preferencia del usuario
  // al volver de background. El usuario puede haber enrolado o desenrolado
  // una huella en Ajustes del SO mientras la app estaba pausada; sin este
  // refresh, `biometric.available` quedaba desactualizado hasta el próximo
  // cold start y la app seguía ofreciendo biometría (o no) de forma
  // incorrecta.
  const refreshBiometric = useCallback(async () => {
    const [capability, biometricFlag] = await Promise.all([
      AuthService.getBiometricCapability(),
      AuthService.isBiometricEnabled(),
    ]);
    setBiometric(capability);
    setIsBiometricEnabled(biometricFlag);
  }, []);

  const initialize = useCallback(async () => {
    const [capability, pinState, biometricFlag, lockoutState] = await Promise.all([
      AuthService.getBiometricCapability(),
      AuthService.getPinState(),
      AuthService.isBiometricEnabled(),
      AuthService.getLockoutState(),
    ]);
    setBiometric(capability);
    setIsBiometricEnabled(biometricFlag);
    setLockout(lockoutState);
    if (pinState === 'absent') {
      setStatus('noPin');
    } else if (pinState === 'inconsistent') {
      setStatus('inconsistentPin');
    } else {
      setStatus('locked');
    }
  }, []);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      const prev = appState.current;
      const wasActive = prev === 'active';
      appState.current = next;

      // IMPORTANTE: solo bloquear en 'background' (la app fue enviada al
      // fondo por el SO: el usuario cambió de app, bloqueó el celular, etc.).
      // NO bloquear en 'inactive': ese estado es transitorio y se dispara
      // por overlays del sistema que NO implican que la app dejó de ser el
      // foco del usuario (file picker, share sheet, central de notificaciones,
      // llamada entrante, etc.). Si bloqueamos en 'inactive', cada export
      // o import de respaldo obliga al usuario a re-autenticarse con
      // Face ID + PIN, generando un ciclo confuso y rompiendo flujos
      // críticos (ver §4.10 del spec).
      if (wasActive && next === 'background') {
        const now = Date.now();
        if (suppressBackgroundLockUntil.current > now) {
          suppressBackgroundLockUntil.current = 0;
        } else {
          setStatus((current) => (current === 'unlocked' ? 'locked' : current));
        }
      }
      // Al volver a foreground, refrescar el lockout: el tiempo restante
      // puede haber cambiado mientras la app estaba en background.
      // También refrescar biometría (BUG-6): el SO puede haber cambiado
      // el estado de enrollment de huellas/Face ID.
      if (prev !== 'active' && next === 'active') {
        suppressBackgroundLockUntil.current = 0;
        void refreshLockout();
        void refreshBiometric();
      }
    });
    return () => subscription.remove();
  }, [refreshLockout, refreshBiometric]);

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
      await refreshLockout();
      setStatus('unlocked');
    },
    [biometric.available, refreshLockout],
  );

  const unlockWithPin = useCallback(async (pin: string): Promise<boolean> => {
    if (pin.length !== PIN_LENGTH) return false;
    try {
      const ok = await AuthService.verifyPin(pin);
      // Refrescar el lockout (cambió si fue éxito o fallo).
      await refreshLockout();
      if (ok) {
        setStatus('unlocked');
      }
      return ok;
    } catch (err) {
      // PinLockedError: propagamos estado de lockout al provider.
      if (err instanceof PinLockedError) {
        await refreshLockout();
      }
      throw err;
    }
  }, [refreshLockout]);

  const unlockWithBiometric = useCallback(async (): Promise<boolean> => {
    if (!biometric.available) return false;
    const ok = await AuthService.authenticateWithBiometric('Desbloquear Gastos');
    if (ok) {
      setStatus('unlocked');
      await refreshLockout();
    }
    return ok;
  }, [biometric.available, refreshLockout]);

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
      await refreshLockout();
    },
    [refreshLockout],
  );

  const disableLockAction = useCallback(async (currentPin: string) => {
    await AuthService.disableWithPin(currentPin);
    setIsBiometricEnabled(false);
    setLockout(INITIAL_LOCKOUT);
    setStatus('unlocked');
  }, []);

  const forceClearLockAction = useCallback(async () => {
    await AuthService.clearPin();
    setIsBiometricEnabled(false);
    setLockout(INITIAL_LOCKOUT);
    setStatus('noPin');
  }, []);

  const value = useMemo<AppLockContextValue>(
    () => ({
      status,
      biometric,
      isBiometricEnabled,
      lockout,
      refreshLockout,
      completeSetup,
      unlockWithPin,
      unlockWithBiometric,
      setBiometricEnabled: setBiometricEnabledAction,
      changePin: changePinAction,
      disableLock: disableLockAction,
      forceClearLock: forceClearLockAction,
      suppressNextBackgroundLockOnce,
    }),
    [
      status,
      biometric,
      isBiometricEnabled,
      lockout,
      refreshLockout,
      completeSetup,
      unlockWithPin,
      unlockWithBiometric,
      setBiometricEnabledAction,
      changePinAction,
      disableLockAction,
      forceClearLockAction,
      suppressNextBackgroundLockOnce,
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
