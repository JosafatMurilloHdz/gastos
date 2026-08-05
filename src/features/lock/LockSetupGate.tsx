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
import { useTheme, radii, spacing, typography } from '../../theme';

type Step = 'enter' | 'confirm' | 'biometric-offer';

interface LockSetupGateProps {
  isInconsistent?: boolean;
}

export function LockSetupGate({ isInconsistent = false }: LockSetupGateProps): React.JSX.Element {
  const { colors } = useTheme();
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
    'enter': isInconsistent ? 'Reconfigurar PIN' : 'Crea tu PIN',
    'confirm': 'Confirma tu PIN',
    'biometric-offer': 'Activa la biometría',
  };

  const hintByStep: Record<Step, string> = {
    'enter': isInconsistent 
      ? 'Tu configuración de seguridad está dañada. Crea un PIN nuevo.'
      : 'Lo usarás para abrir la app',
    'confirm': 'Ingrésalo una vez más',
    'biometric-offer': `Podrás usar ${getBiometricLabel(biometric.kind)} para abrir la app más rápido`,
  };

  if (step === 'biometric-offer' && biometric.available) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.offer}>
          <Text style={[s.offerTitle, { color: colors.textPrimary }]}>{titleByStep[step]}</Text>
          <Text style={[s.offerHint, { color: colors.textSecondary }]}>{hintByStep[step]}</Text>
          <Pressable
            onPress={() => {
              setEnableBiometric(true);
              void finalizeSetup(true);
            }}
            disabled={isSubmitting}
            style={({ pressed }) => [
              s.primaryButton,
              { backgroundColor: colors.accent },
              pressed && s.pressed,
              isSubmitting && s.disabled,
            ]}
          >
            <Text style={[s.primaryButtonText, { color: colors.chipActiveText }]}>
              {isSubmitting && enableBiometric ? '…' : `Activar ${getBiometricLabel(biometric.kind)}`}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => void finalizeSetup(false)}
            disabled={isSubmitting}
            style={({ pressed }) => [
              s.secondaryButton,
              pressed && s.pressed,
              isSubmitting && s.disabled,
            ]}
          >
            <Text style={[s.secondaryButtonText, { color: colors.textSecondary }]}>Ahora no</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom', 'left', 'right']}>
      <View style={s.header}>
        <Text style={[s.title, { color: colors.textPrimary }]}>{titleByStep[step]}</Text>
        <Text style={[s.hint, { color: isInconsistent && step === 'enter' ? colors.danger : colors.textSecondary }]}>{hintByStep[step]}</Text>
      </View>
      <Animated.View
        style={[s.dotsWrap, { transform: [{ translateX: shakeTranslate }] }]}
      >
        <PinDots length={PIN_LENGTH} filled={currentPin.length} error={error !== null} />
        {error ? <Text style={[s.errorText, { color: colors.danger }]}>{error}</Text> : null}
      </Animated.View>
      <View style={s.padWrap}>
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

const s = StyleSheet.create({
  safe: {
    flex: 1,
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
  },
  hint: {
    ...typography.caption,
    textAlign: 'center',
  },
  dotsWrap: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  errorText: {
    ...typography.caption,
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
    textAlign: 'center',
  },
  offerHint: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  primaryButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    ...typography.button,
  },
  secondaryButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
