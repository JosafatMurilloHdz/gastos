import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { PinDots } from '../lock/components/PinDots';
import { PinPad } from '../lock/components/PinPad';
import { useAppLock } from '../../hooks/useAppLock';
import { getBiometricLabel, PIN_LENGTH } from '../../services/AuthService';
import { colors, radii, spacing, typography } from '../../theme';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Ajustes'>;
type SubView = 'main' | 'change-pin-current' | 'change-pin-new' | 'change-pin-confirm' | 'disable-pin';

export function SecuritySettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const {
    biometric,
    isBiometricEnabled,
    setBiometricEnabled,
    changePin,
    disableLock,
  } = useAppLock();
  const [subView, setSubView] = useState<SubView>('main');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyToggle, setBusyToggle] = useState(false);
  const storedCurrentPinRef = useRef<string | null>(null);
  const storedNewPinRef = useRef<string | null>(null);
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (subView === 'main') {
      storedCurrentPinRef.current = null;
      storedNewPinRef.current = null;
      setPin('');
      setError(null);
    }
  }, [subView]);

  useEffect(() => {
    if (subView === 'main') return;
    if (pin.length !== PIN_LENGTH || isSubmitting) return;
    void handlePinComplete();
  }, [pin, isSubmitting, subView]);

  async function handlePinComplete() {
    setIsSubmitting(true);
    try {
      if (subView === 'change-pin-current') {
        storedCurrentPinRef.current = pin;
        setPin('');
        setSubView('change-pin-new');
        return;
      }
      if (subView === 'change-pin-new') {
        storedNewPinRef.current = pin;
        setPin('');
        setSubView('change-pin-confirm');
        return;
      }
      if (subView === 'change-pin-confirm') {
        const newPin = storedNewPinRef.current;
        const currentPin = storedCurrentPinRef.current;
        if (!newPin || !currentPin) return;
        if (pin !== newPin) {
          triggerError('Los PIN no coinciden');
          setPin('');
          setSubView('change-pin-new');
          return;
        }
        await changePin(currentPin, newPin);
        Alert.alert('Listo', 'Tu PIN fue actualizado');
        setSubView('main');
        return;
      }
      if (subView === 'disable-pin') {
        await disableLock(pin);
        Alert.alert('Listo', 'El bloqueo de la app fue desactivado');
        setSubView('main');
        return;
      }
    } catch (err) {
      triggerError(err instanceof Error ? err.message : 'Error');
      if (subView === 'change-pin-current' || subView === 'disable-pin') {
        setPin('');
      }
      if (subView === 'change-pin-confirm') {
        storedCurrentPinRef.current = null;
        storedNewPinRef.current = null;
        setPin('');
        setSubView('change-pin-current');
      }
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
    if (pin.length >= PIN_LENGTH) return;
    setPin((p) => p + digit);
  }

  function handleDelete() {
    if (isSubmitting || error) return;
    setPin((p) => p.slice(0, -1));
  }

  async function handleBiometricToggle(next: boolean) {
    if (busyToggle) return;
    if (next && !biometric.available) {
      Alert.alert(
        'No disponible',
        'Este dispositivo no tiene biometría configurada.',
      );
      return;
    }
    setBusyToggle(true);
    try {
      await setBiometricEnabled(next);
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo cambiar',
      );
    } finally {
      setBusyToggle(false);
    }
  }

  if (subView !== 'main') {
    const titles: Record<SubView, string> = {
      'change-pin-current': 'Ingresa tu PIN actual',
      'change-pin-new': 'Crea tu nuevo PIN',
      'change-pin-confirm': 'Confirma tu nuevo PIN',
      'disable-pin': 'Ingresa tu PIN para confirmar',
      'main': '',
    };
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <Header
          title="Seguridad"
          onBack={() => {
            storedCurrentPinRef.current = null;
            storedNewPinRef.current = null;
            setSubView('main');
            setPin('');
            setError(null);
          }}
          backLabel="← Ajustes"
        />
        <View style={styles.subBody}>
          <Text style={styles.subTitle}>{titles[subView]}</Text>
          <Animated.View
            style={[styles.dotsWrap, { transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] }) }] }]}
          >
            <PinDots length={PIN_LENGTH} filled={pin.length} error={error !== null} />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </Animated.View>
        </View>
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

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Ajustes"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seguridad</Text>
          <Text style={styles.sectionHint}>
            Protege el acceso a tus cuentas y gastos con un PIN y, si tu
            dispositivo lo permite, con biometría.
          </Text>
        </View>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{getBiometricLabel(biometric.kind)}</Text>
            <Text style={styles.rowSubtitle}>
              {biometric.available
                ? isBiometricEnabled
                  ? 'Activado: podrás abrir la app con biometría'
                  : 'Desactivado: solo se usará el PIN'
                : 'No disponible en este dispositivo'}
            </Text>
          </View>
          <Switch
            value={isBiometricEnabled && biometric.available}
            onValueChange={handleBiometricToggle}
            disabled={!biometric.available || busyToggle}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.textPrimary}
          />
        </View>

        <Pressable
          onPress={() => setSubView('change-pin-current')}
          style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
        >
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Cambiar PIN</Text>
            <Text style={styles.rowSubtitle}>Actualiza tu PIN de acceso</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            Alert.alert(
              'Desactivar bloqueo',
              'Para confirmar, ingresa tu PIN. La app volverá a abrirse sin pedir nada.',
              [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Continuar', onPress: () => setSubView('disable-pin') },
              ],
            )
          }
          style={({ pressed }) => [styles.dangerRow, pressed && styles.pressed]}
        >
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, styles.dangerText]}>
              Desactivar bloqueo
            </Text>
            <Text style={styles.rowSubtitle}>
              La app se abrirá sin pedir PIN ni biometría
            </Text>
          </View>
          <Text style={[styles.chevron, styles.dangerText]}>›</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  section: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  sectionHint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.danger,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  rowSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  chevron: {
    ...typography.title,
    color: colors.textMuted,
  },
  dangerText: {
    color: colors.danger,
  },
  pressed: { opacity: 0.85 },
  subBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  subTitle: {
    ...typography.title,
    color: colors.textPrimary,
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
    paddingBottom: spacing.lg,
  },
});
