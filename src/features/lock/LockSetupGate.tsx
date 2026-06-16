import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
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
import { colors, radii, spacing, typography } from '../../theme';

type Step = 'enter' | 'confirm' | 'biometric-offer';

export function LockSetupGate(): React.JSX.Element {
  const { biometric, completeSetup } = useAppLock();
  const [step, setStep] = useState<Step>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [enableBiometric, setEnableBiometric] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;
  const promptShownRef = useRef(false);

  const currentPin = step === 'confirm' ? confirmPin : firstPin;
  const setCurrentPin = step === 'confirm' ? setConfirmPin : setFirstPin;

  useEffect(() => {
    if (currentPin.length !== PIN_LENGTH || isSubmitting) return;
    if (step === 'enter') {
      setStep('confirm');
      return;
    }
    if (step === 'confirm') {
      void handleConfirmSubmit();
    }
  }, [currentPin, isSubmitting, step]);

  async function handleConfirmSubmit() {
    if (confirmPin !== firstPin) {
      triggerError('Los PIN no coinciden');
      setFirstPin('');
      setConfirmPin('');
      setStep('enter');
      return;
    }
    if (biometric.available) {
      setStep('biometric-offer');
      await offerBiometric();
    } else {
      await finalizeSetup(false);
    }
  }

  async function offerBiometric() {
    if (promptShownRef.current) return;
    promptShownRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }

  async function finalizeSetup(biometricEnabled: boolean) {
    setIsSubmitting(true);
    try {
      await completeSetup(firstPin, biometricEnabled);
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo guardar el PIN',
      );
      setFirstPin('');
      setConfirmPin('');
      setStep('enter');
      promptShownRef.current = false;
    } finally {
      setIsSubmitting(false);
    }
  }

  function triggerError(message: string) {
    setError(message);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => setError(null));
  }

  function handleDigit(digit: string) {
    if (isSubmitting || error) return;
    if (currentPin.length >= PIN_LENGTH) return;
    setCurrentPin((p) => p + digit);
  }

  function handleDelete() {
    if (isSubmitting || error) return;
    setCurrentPin((p) => p.slice(0, -1));
  }

  const shakeTranslate = shake.interpolate({
    inputRange: [-1, 1],
    outputRange: [-10, 10],
  });

  const titleByStep: Record<Step, string> = {
    'enter': 'Crea tu PIN',
    'confirm': 'Confirma tu PIN',
    'biometric-offer': 'Activa la biometría',
  };

  const hintByStep: Record<Step, string> = {
    'enter': 'Lo usarás para abrir la app',
    'confirm': 'Ingrésalo una vez más',
    'biometric-offer': `Podrás usar ${getBiometricLabel(biometric.kind)} para abrir la app más rápido`,
  };

  if (step === 'biometric-offer' && biometric.available) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.offer}>
          <Text style={styles.offerTitle}>{titleByStep[step]}</Text>
          <Text style={styles.offerHint}>{hintByStep[step]}</Text>
          <Pressable
            onPress={() => {
              setEnableBiometric(true);
              void finalizeSetup(true);
            }}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
              isSubmitting && styles.disabled,
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {isSubmitting && enableBiometric ? '…' : `Activar ${getBiometricLabel(biometric.kind)}`}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => void finalizeSetup(false)}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
              isSubmitting && styles.disabled,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Ahora no</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>{titleByStep[step]}</Text>
        <Text style={styles.hint}>{hintByStep[step]}</Text>
      </View>
      <Animated.View
        style={[styles.dotsWrap, { transform: [{ translateX: shakeTranslate }] }]}
      >
        <PinDots length={PIN_LENGTH} filled={currentPin.length} error={error !== null} />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </Animated.View>
      <View style={styles.padWrap}>
        <PinPad
          onDigit={handleDigit}
          onDelete={handleDelete}
          showBiometric={false}
          disabled={isSubmitting}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xxl,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  dotsWrap: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  padWrap: {
    alignItems: 'center',
  },
  offer: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  offerTitle: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  offerHint: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    ...typography.button,
    color: colors.chipActiveText,
  },
  secondaryButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.textSecondary,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
