import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  StyleSheet,
  Text,
  View,
  type AppStateStatus,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinDots } from './components/PinDots';
import { PinPad } from './components/PinPad';
import { useAppLock } from '../../hooks/useAppLock';
import { PIN_LENGTH, PinLockedError, getBiometricLabel } from '../../services/AuthService';
import { useTheme, radii, spacing, typography } from '../../theme';

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec >= 60) {
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return sec > 0 ? `${min}m ${sec}s` : `${min}m`;
  }
  return `${totalSec}s`;
}

export function LockScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const {
    biometric,
    isBiometricEnabled,
    lockout,
    refreshLockout,
    unlockWithPin,
    unlockWithBiometric,
  } = useAppLock();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPinFallback, setShowPinFallback] = useState(false);
  // Tick local para que el countdown de `lockout.remainingMs` se re-renderice
  // cada segundo mientras la app está en foreground. La fuente de verdad es
  // `lockout.lockedUntil` (en SecureStore); nosotros solo re-disparamos el
  // cómputo del provider cada 1s.
  const [, setTick] = useState(0);
  const shake = useRef(new Animated.Value(0)).current;
  const triedBiometricRef = useRef(false);

  const canUseBiometric = biometric.available && isBiometricEnabled;

  // La biometría solo puede mostrarse cuando la app está en foreground.
  // Si el LockScreen se monta mientras la app pasa a background (al cambiar
  // de app o bloquear el celular), el prompt del sistema no puede mostrarse
  // y la promesa queda pendiente. Por eso esperamos a que AppState vuelva
  // a 'active' antes de intentar la biometría.
  const [isAppActive, setIsAppActive] = useState<boolean>(
    AppState.currentState === 'active',
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next: AppStateStatus) => {
      setIsAppActive(next === 'active');
    });
    return () => subscription.remove();
  }, []);

  // Al volver a foreground, resetear el estado del intento de biometría.
  // Un intento previo pudo cancelarse espuriamente al pasar a background
  // (el prompt no puede mostrarse fuera de foreground), y no queremos que
  // eso deje al usuario atascado en el fallback de PIN. Al regresar, la
  // biometría se re-intenta automáticamente como en un abierto fresco.
  useEffect(() => {
    if (!isAppActive) return;
    if (!canUseBiometric) return;
    triedBiometricRef.current = false;
    setShowPinFallback(false);
  }, [isAppActive, canUseBiometric]);

  useEffect(() => {
    if (!isAppActive) return;
    if (triedBiometricRef.current) return;
    if (!canUseBiometric) {
      setShowPinFallback(true);
      return;
    }
    // Pequeño delay para que AppState.currentState se estabilice y evitar
    // disparar la biometría durante la transición active → inactive/background.
    // En Android, currentState puede tardar un tick en actualizarse tras
    // emitir el evento 'change', así que leerlo de forma diferida es más
    // confiable que el estado de React isAppActive en el momento del montaje.
    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      if (AppState.currentState !== 'active') return;
      if (triedBiometricRef.current) return;
      triedBiometricRef.current = true;
      (async () => {
        const ok = await unlockWithBiometric();
        if (cancelled) return;
        if (!ok) {
          // Si la app ya no está activa, el fallo fue por salir a background
          // (no por el usuario). Permitir re-intento al volver a foreground.
          if (AppState.currentState !== 'active') {
            triedBiometricRef.current = false;
            return;
          }
          setShowPinFallback(true);
        }
      })();
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isAppActive, canUseBiometric, unlockWithBiometric]);

  useEffect(() => {
    if (pin.length !== PIN_LENGTH || isVerifying) return;
    // Si el lockout está activo, ignorar el intento y limpiar el input.
    // El provider ya tiene `lockout.locked === true` y `PinPad` está
    // deshabilitado; este es un safety net para entradas en vuelo.
    if (lockout.locked) {
      setPin('');
      return;
    }
    setIsVerifying(true);
    (async () => {
      try {
        const ok = await unlockWithPin(pin);
        if (!ok) {
          triggerError();
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      } catch (err) {
        if (err instanceof PinLockedError) {
          // Trigger error visual + haptics para que el usuario entienda
          // que el sistema lo bloqueó, no que escribió mal.
          triggerError();
        } else {
          throw err;
        }
      } finally {
        setIsVerifying(false);
      }
    })();
  }, [pin, isVerifying, unlockWithPin, lockout.locked]);

  // Ticker del countdown: cada 1s refresca el provider para que el
  // `lockout.remainingMs` baje, y al llegar a 0 desbloquea el input.
  useEffect(() => {
    if (!lockout.locked) return;
    const id = setInterval(() => {
      // Si ya expiró, refrescar el provider (cambia a `locked: false`).
      if (lockout.remainingMs <= 1000) {
        void refreshLockout();
      }
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [lockout.locked, lockout.remainingMs, refreshLockout]);

  function triggerError() {
    setError(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      setPin('');
      setError(false);
    });
  }

  function handleDigit(digit: string) {
    if (isVerifying || error) return;
    if (pin.length >= PIN_LENGTH) return;
    setPin((current) => current + digit);
  }

  function handleDelete() {
    if (isVerifying || error) return;
    setPin((current) => current.slice(0, -1));
  }

  async function handleBiometric() {
    if (isVerifying) return;
    const ok = await unlockWithBiometric();
    if (!ok) {
      setShowPinFallback(true);
    }
  }

  const shakeTranslate = shake.interpolate({
    inputRange: [-1, 1],
    outputRange: [-10, 10],
  });

  const showBiometricButton = canUseBiometric;
  const showPinEntry = !canUseBiometric || showPinFallback;

  return (
    <View style={[s.overlay, { backgroundColor: colors.bg }]}>
      <SafeAreaView style={s.safe} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.brand}>
          <View style={[s.brandGlyph, { backgroundColor: colors.accent }]}>
            <Text style={[s.brandGlyphText, { color: colors.chipActiveText }]}>G</Text>
          </View>
          <Text style={[s.brandName, { color: colors.textPrimary }]}>Gastos</Text>
          <Text style={[s.brandSubtitle, { color: colors.textSecondary }]}>App bloqueada</Text>
        </View>

        {lockout.locked ? (
          <View style={s.lockoutWrap}>
            <View style={[s.lockoutBadge, { backgroundColor: colors.danger }]}>
              <Text style={[s.lockoutBadgeText, { color: colors.chipActiveText }]}>
                Bloqueado
              </Text>
            </View>
            <Text style={[s.lockoutText, { color: colors.textPrimary }]}>
              Demasiados intentos. Espera {formatRemaining(lockout.remainingMs)} para volver a intentarlo.
            </Text>
          </View>
        ) : showPinEntry ? (
          <Animated.View
            style={[
              s.dotsWrap,
              { transform: [{ translateX: shakeTranslate }] },
            ]}
          >
            <PinDots length={PIN_LENGTH} filled={pin.length} error={error} />
            <Text style={[s.errorText, { color: colors.textSecondary }]}>
              {error
                ? 'PIN incorrecto'
                : lockout.attempts > 0
                  ? `PIN incorrecto. ${lockout.attemptsRemaining} intento${lockout.attemptsRemaining === 1 ? '' : 's'} antes del bloqueo.`
                  : 'Ingresa tu PIN'}
            </Text>
          </Animated.View>
        ) : (
          <View style={s.biometricHint}>
            <Text style={[s.biometricHintText, { color: colors.textSecondary }]}>
              {`Confirma con ${getBiometricLabel(biometric.kind)}`}
            </Text>
          </View>
        )}

        <View style={s.padWrap}>
          <PinPad
            onDigit={handleDigit}
            onDelete={handleDelete}
            onBiometric={handleBiometric}
            biometricLabel={getBiometricLabel(biometric.kind)}
            showBiometric={showBiometricButton}
            disabled={isVerifying || !showPinEntry || lockout.locked}
          />
        </View>

        {canUseBiometric && showPinFallback ? (
          <Text style={[s.switchHint, { color: colors.textMuted }]}>
            {`También puedes usar ${getBiometricLabel(biometric.kind)} desde el teclado`}
          </Text>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
    paddingVertical: spacing.xl,
  },
  brand: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  brandGlyph: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandGlyphText: {
    fontSize: 32,
    fontWeight: '800',
  },
  brandName: {
    ...typography.title,
    marginTop: spacing.md,
  },
  brandSubtitle: {
    ...typography.caption,
  },
  dotsWrap: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  errorText: {
    ...typography.caption,
  },
  biometricHint: {
    alignItems: 'center',
  },
  biometricHintText: {
    ...typography.body,
  },
  padWrap: {
    alignItems: 'center',
  },
  switchHint: {
    ...typography.caption,
    textAlign: 'center',
  },
  lockoutWrap: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  lockoutBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  lockoutBadgeText: {
    ...typography.caption,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  lockoutText: {
    ...typography.body,
    textAlign: 'center',
    fontWeight: '600',
  },
});
