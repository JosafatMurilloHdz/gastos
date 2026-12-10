import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { ResetConfirmSheet } from '../../components/ResetConfirmSheet';
import { PinConfirmModal } from '../../components/PinConfirmModal';
import { BackupSection } from '../../components/BackupSection';
import { BackupSettings } from '../../components/BackupSettings';
import { SetInitialBalancesSheet } from '../../components/SetInitialBalancesSheet';
import { PinDots } from '../lock/components/PinDots';
import { PinPad } from '../lock/components/PinPad';
import { useAppLock } from '../../hooks/useAppLock';
import { useAppUpdater } from '../../hooks/useAppUpdater';
import { getBiometricLabel, PIN_LENGTH } from '../../services/AuthService';
import { ResetService } from '../../services/ResetService';
import { useTheme, radii, spacing, typography } from '../../theme';
import type { ThemePresetDefinition } from '../../theme';
import type { RootTabParamList } from '../../navigation/types';

// VUL-019: clave SecureStore para el toggle de modo inmersivo. El
// valor es '0' (desactivado) o ausente (activado, default).
const KEY_IMMERSIVE_MODE = 'app.ui.immersiveMode';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Ajustes'>;
type SubView = 'main' | 'change-pin-current' | 'change-pin-new' | 'change-pin-confirm' | 'disable-pin';

interface ThemePresetCardProps {
  definition: ThemePresetDefinition;
  isActive: boolean;
  onSelect: () => void;
}

/**
 * Miniatura de un ThemePreset para la galería de Ajustes.
 * Pre-renderiza un preview con bg/surface/accent/textPrimary reales del
 * preset (sin reacoplar `useTheme`), así el usuario ve la paleta antes
 * de aplicarla.
 */
function ThemePresetCard({
  definition,
  isActive,
  onSelect,
}: ThemePresetCardProps): React.JSX.Element {
  const { colors: currentColors } = useTheme();
  const c = definition.colors;
  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`Tema ${definition.label}`}
      style={({ pressed }) => [
        s.themeCard,
        {
          borderColor: isActive ? currentColors.accent : currentColors.border,
          backgroundColor: currentColors.surface,
        },
        pressed && s.pressed,
      ]}
    >
      <View
        style={[
          s.themePreview,
          { backgroundColor: c.bg, borderColor: c.border },
        ]}
      >
        <View
          style={[
            s.themePreviewAccent,
            { backgroundColor: c.accent },
          ]}
        />
        <View
          style={[
            s.themePreviewSurface,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Text style={[s.themePreviewGlyph, { color: c.textPrimary }]}>
            {definition.glyph}
          </Text>
        </View>
      </View>
      <Text
        style={[
          s.themeLabel,
          { color: isActive ? currentColors.accent : currentColors.textSecondary },
          isActive && s.themeLabelActive,
        ]}
      >
        {definition.label}
      </Text>
    </Pressable>
  );
}

export function SecuritySettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { colors, preset, setPreset, isDark, availablePresets } = useTheme();
  const {
    status: lockStatus,
    biometric,
    isBiometricEnabled,
    setBiometricEnabled,
    changePin,
    disableLock,
    forceClearLock,
  } = useAppLock();
  const {
    isSupported: isUpdaterSupported,
    installedVersion,
    isChecking: isCheckingUpdates,
    checkManually,
  } = useAppUpdater();
  const [subView, setSubView] = useState<SubView>('main');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyToggle, setBusyToggle] = useState(false);
  const [resetSheetVisible, setResetSheetVisible] = useState(false);
  const [pinConfirmVisible, setPinConfirmVisible] = useState(false);
  const [initialBalancesSheetVisible, setInitialBalancesSheetVisible] = useState(false);
  // VUL-019: estado del modo inmersivo. Se lee al montar y se
  // actualiza cuando el usuario lo cambia.
  const [isImmersiveMode, setIsImmersiveMode] = useState(true);
  const storedCurrentPinRef = useRef<string | null>(null);
  const storedNewPinRef = useRef<string | null>(null);
  const shake = useRef(new Animated.Value(0)).current;

  // VUL-019: leer el setting al montar.
  useEffect(() => {
    void (async () => {
      const v = await SecureStore.getItemAsync(KEY_IMMERSIVE_MODE);
      setIsImmersiveMode(v !== '0');
    })();
  }, []);

  useEffect(() => {
    if (subView === 'main') {
      storedCurrentPinRef.current = null;
      storedNewPinRef.current = null;
      setPin('');
      setError(null);
    }
  }, [subView]);

  // VUL-011: Clear PIN state if app goes to background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState !== 'active') {
        setSubView('main');
        storedCurrentPinRef.current = null;
        storedNewPinRef.current = null;
        setPin('');
        setError(null);
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);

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

  // VUL-019: handler del toggle de modo inmersivo. Persiste en
  // SecureStore con clave `app.ui.immersiveMode` ('0' = off, ausente
  // = on). El cambio se aplica en cuanto la app vuelve a foreground
  // (ver `useImmersiveMode` que re-lee el setting en AppState
  // 'active'). Si el usuario acaba de desactivar y la barra sigue
  // oculta, también la hacemos visible inmediatamente.
  async function handleImmersiveToggle(next: boolean) {
    if (busyToggle) return;
    setBusyToggle(true);
    try {
      if (next) {
        await SecureStore.deleteItemAsync(KEY_IMMERSIVE_MODE);
      } else {
        await SecureStore.setItemAsync(KEY_IMMERSIVE_MODE, '0');
      }
      setIsImmersiveMode(next);
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo cambiar',
      );
    } finally {
      setBusyToggle(false);
    }
  }

  async function handleReset(clearAuth: boolean): Promise<void> {
    await ResetService.resetAllData();
    if (clearAuth) {
      await forceClearLock();
    }
    Alert.alert(
      'Datos borrados',
      'La base de datos se restableció a su estado inicial.',
    );
  }

  function handleResetClick(): void {
    // VUL-3: si hay PIN configurado, exigir verificación antes de abrir
    // el sheet de confirmación. Si no hay PIN, abrir el sheet directamente
    // (consistente con el resto de la app en estado `noPin`).
    if (lockStatus === 'noPin') {
      setResetSheetVisible(true);
    } else {
      setPinConfirmVisible(true);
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
      <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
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
        <View style={s.subBody}>
          <Text style={[s.subTitle, { color: colors.textPrimary }]}>{titles[subView]}</Text>
          <Animated.View
            style={[s.dotsWrap, { transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] }) }] }]}
          >
            <PinDots length={PIN_LENGTH} filled={pin.length} error={error !== null} />
            {error ? <Text style={[s.errorText, { color: colors.danger }]}>{error}</Text> : null}
          </Animated.View>
        </View>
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

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Ajustes"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.textSecondary }]}>Apariencia</Text>
          <Text style={[s.sectionHint, { color: colors.textMuted }]}>
            Elige el tema de colores de la aplicación.
          </Text>
        </View>

        <View style={[s.themeGrid, { borderColor: colors.border }]}>
          {availablePresets.map((opt) => (
            <ThemePresetCard
              key={opt.key}
              definition={opt}
              isActive={opt.key === preset}
              onSelect={() => setPreset(opt.key)}
            />
          ))}
        </View>

        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.textSecondary }]}>Seguridad</Text>
          <Text style={[s.sectionHint, { color: colors.textMuted }]}>
            Protege el acceso a tus cuentas y gastos con un PIN y, si tu
            dispositivo lo permite, con biometría.
          </Text>
        </View>

        <View style={[s.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={s.rowText}>
            <Text style={[s.rowTitle, { color: colors.textPrimary }]}>{getBiometricLabel(biometric.kind)}</Text>
            <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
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
            // AC-003: label y hint accesibles para que TalkBack
            // asocie el Switch con el Text adyacente y describa
            // el efecto. Sin esto, un usuario con screen reader
            // solo escucha "interruptor, activado/desactivado"
            // sin saber qué controla.
            accessibilityLabel={`Activar ${getBiometricLabel(biometric.kind)}`}
            accessibilityHint="Permite abrir la app con biometría en lugar del PIN"
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={isDark ? colors.textPrimary : '#FFFFFF'}
          />
        </View>

        {/* VUL-019: toggle del modo inmersivo. Si la barra del sistema
            se queda invisible persistentemente, el usuario puede
            desactivarla acá. El cambio se aplica en cuanto la app
            vuelve a foreground (ver `useImmersiveMode`). */}
        <View style={[s.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={s.rowText}>
            <Text style={[s.rowTitle, { color: colors.textPrimary }]}>Modo inmersivo</Text>
            <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
              {isImmersiveMode
                ? 'Activado: la barra del sistema se oculta'
                : 'Desactivado: la barra del sistema siempre visible'}
            </Text>
          </View>
          <Switch
            value={isImmersiveMode}
            onValueChange={handleImmersiveToggle}
            disabled={busyToggle}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={isDark ? colors.textPrimary : '#FFFFFF'}
            accessibilityLabel="Modo inmersivo"
            accessibilityHint="Oculta la barra de navegación del sistema. Desactívalo si la barra se queda invisible persistentemente."
          />
        </View>

        <Pressable
          onPress={() => setSubView('change-pin-current')}
          style={({ pressed }) => [s.actionRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && s.pressed]}
        >
          <View style={s.rowText}>
            <Text style={[s.rowTitle, { color: colors.textPrimary }]}>Cambiar PIN</Text>
            <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>Actualiza tu PIN de acceso</Text>
          </View>
          <Text style={[s.chevron, { color: colors.textMuted }]}>›</Text>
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
          style={({ pressed }) => [s.dangerRow, { backgroundColor: colors.surface, borderColor: colors.danger }, pressed && s.pressed]}
        >
          <View style={s.rowText}>
            <Text style={[s.rowTitle, { color: colors.danger }]}>
              Desactivar bloqueo
            </Text>
            <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
              La app se abrirá sin pedir PIN ni biometría
            </Text>
          </View>
          <Text style={[s.chevron, { color: colors.danger }]}>›</Text>
        </Pressable>

        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.textSecondary }]}>Cuentas y Saldos Iniciales</Text>
          <Text style={[s.sectionHint, { color: colors.textMuted }]}>
            Configura el saldo inicial con el que comienzas en la aplicación sin generar registros de ingreso ni gasto.
          </Text>
        </View>

        <Pressable
          onPress={() => setInitialBalancesSheetVisible(true)}
          style={({ pressed }) => [
            s.actionRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed && s.pressed,
          ]}
        >
          <View style={s.rowText}>
            <Text style={[s.rowTitle, { color: colors.textPrimary }]}>Ajustar saldos iniciales</Text>
            <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
              Establece el saldo base de Efectivo, Débito, Crédito y Ahorro
            </Text>
          </View>
          <Text style={[s.chevron, { color: colors.textMuted }]}>›</Text>
        </Pressable>

        <BackupSection />

        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.textSecondary }]}>
            Respaldo Automático
          </Text>
          <BackupSettings />
        </View>

        {isUpdaterSupported ? (
          <>
            <View style={s.section}>
              <Text style={[s.sectionTitle, { color: colors.textSecondary }]}>
                Actualizaciones
              </Text>
              <Text style={[s.sectionHint, { color: colors.textMuted }]}>
                {installedVersion
                  ? `Versión instalada: v${installedVersion.versionName} (build ${installedVersion.versionCode})`
                  : 'Comprueba si existe una nueva release en GitHub.'}
              </Text>
            </View>

            <Pressable
              onPress={() => {
                if (isCheckingUpdates) return;
                void checkManually().then(({ release, error: checkError }) => {
                  if (checkError) {
                    Alert.alert('Actualizaciones', checkError);
                  } else if (!release) {
                    Alert.alert(
                      'Sin novedades',
                      'Tienes la última versión disponible de Gastos.',
                    );
                  }
                });
              }}
              disabled={isCheckingUpdates}
              style={({ pressed }) => [
                s.actionRow,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && s.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Buscar actualizaciones de Gastos"
            >
              <View style={s.rowText}>
                <Text style={[s.rowTitle, { color: colors.textPrimary }]}>
                  Buscar actualizaciones de Gastos
                </Text>
                <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
                  {isCheckingUpdates
                    ? 'Buscando actualizaciones…'
                    : 'Comprueba si hay una versión nueva en GitHub Releases'}
                </Text>
              </View>
              {isCheckingUpdates ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <Text style={[s.chevron, { color: colors.textMuted }]}>›</Text>
              )}
            </Pressable>
          </>
        ) : null}

        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.danger }]}>Zona peligrosa</Text>
          <Text style={[s.sectionHint, { color: colors.textMuted }]}>
            Restablece la base de datos a su estado inicial. No se puede
            deshacer.
          </Text>
        </View>

        <Pressable
          onPress={handleResetClick}
          style={({ pressed }) => [
            s.dangerButton,
            { borderColor: colors.danger, backgroundColor: colors.surface },
            pressed && s.pressed,
          ]}
        >
          <Text style={[s.dangerButtonText, { color: colors.danger }]}>Borrar todos los datos</Text>
        </Pressable>

        <ResetConfirmSheet
          visible={resetSheetVisible}
          onClose={() => setResetSheetVisible(false)}
          onConfirm={handleReset}
        />

        <SetInitialBalancesSheet
          visible={initialBalancesSheetVisible}
          onClose={() => setInitialBalancesSheetVisible(false)}
        />

        <PinConfirmModal
          visible={pinConfirmVisible}
          title="Confirma tu PIN para borrar"
          message="Ingresa tu PIN para continuar con esta acción destructiva."
          onClose={() => setPinConfirmVisible(false)}
          onVerified={() => setResetSheetVisible(true)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  section: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionTitle: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  sectionHint: {
    ...typography.caption,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  themeCard: {
    width: '31%',
    flexGrow: 1,
    padding: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    gap: spacing.xs,
    alignItems: 'center',
  },
  themePreview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.md,
    padding: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themePreviewAccent: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: radii.pill,
  },
  themePreviewSurface: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themePreviewGlyph: {
    fontSize: 18,
    fontWeight: '700',
  },
  themeLabel: {
    ...typography.caption,
    fontWeight: '700',
    textAlign: 'center',
  },
  themeLabelActive: {
    textDecorationLine: 'underline',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    ...typography.body,
    fontWeight: '600',
  },
  rowSubtitle: {
    ...typography.caption,
  },
  chevron: {
    ...typography.title,
  },
  pressed: { opacity: 0.85 },
  dangerButton: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.lg,
    borderRadius: radii.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  dangerButtonText: {
    ...typography.button,
  },
  subBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  subTitle: {
    ...typography.title,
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
    paddingBottom: spacing.lg,
  },
});
