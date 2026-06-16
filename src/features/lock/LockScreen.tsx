import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinDots } from './components/PinDots';
import { PinPad } from './components/PinPad';
import { useAppLock } from '../../hooks/useAppLock';
import { PIN_LENGTH, getBiometricLabel } from '../../services/AuthService';
import { colors, spacing, typography } from '../../theme';

export function LockScreen(): React.JSX.Element {
  const {
    biometric,
    isBiometricEnabled,
    unlockWithPin,
    unlockWithBiometric,
  } = useAppLock();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPinFallback, setShowPinFallback] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;
  const triedBiometricRef = useRef(false);

  const canUseBiometric = biometric.available && isBiometricEnabled;

  useEffect(() => {
    if (triedBiometricRef.current) return;
    if (!canUseBiometric) {
      setShowPinFallback(true);
      return;
    }
    triedBiometricRef.current = true;
    (async () => {
      const ok = await unlockWithBiometric();
      if (!ok) {
        setShowPinFallback(true);
      }
    })();
  }, [canUseBiometric, unlockWithBiometric]);

  useEffect(() => {
    if (pin.length !== PIN_LENGTH || isVerifying) return;
    setIsVerifying(true);
    (async () => {
      const ok = await unlockWithPin(pin);
      if (!ok) {
        triggerError();
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      setIsVerifying(false);
    })();
  }, [pin, isVerifying, unlockWithPin]);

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
    <View style={styles.overlay}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.brand}>
          <Text style={styles.brandGlyph}>G</Text>
          <Text style={styles.brandName}>Gastos</Text>
          <Text style={styles.brandSubtitle}>App bloqueada</Text>
        </View>

        {showPinEntry ? (
          <Animated.View
            style={[
              styles.dotsWrap,
              { transform: [{ translateX: shakeTranslate }] },
            ]}
          >
            <PinDots length={PIN_LENGTH} filled={pin.length} error={error} />
            <Text style={styles.errorText}>
              {error ? 'PIN incorrecto' : 'Ingresa tu PIN'}
            </Text>
          </Animated.View>
        ) : (
          <View style={styles.biometricHint}>
            <Text style={styles.biometricHintText}>
              {`Confirma con ${getBiometricLabel(biometric.kind)}`}
            </Text>
          </View>
        )}

        <View style={styles.padWrap}>
          <PinPad
            onDigit={handleDigit}
            onDelete={handleDelete}
            onBiometric={handleBiometric}
            biometricLabel={getBiometricLabel(biometric.kind)}
            showBiometric={showBiometricButton}
            disabled={isVerifying || !showPinEntry}
          />
        </View>

        {canUseBiometric && showPinFallback ? (
          <Text style={styles.switchHint}>
            {`También puedes usar ${getBiometricLabel(biometric.kind)} desde el teclado`}
          </Text>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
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
    borderRadius: 16,
    backgroundColor: colors.accent,
    color: colors.chipActiveText,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 64,
    overflow: 'hidden',
  },
  brandName: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  brandSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dotsWrap: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  errorText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  biometricHint: {
    alignItems: 'center',
  },
  biometricHintText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  padWrap: {
    alignItems: 'center',
  },
  switchHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
