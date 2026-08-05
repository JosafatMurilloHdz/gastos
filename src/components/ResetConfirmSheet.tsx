import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { Sheet } from './Sheet';

export interface ResetConfirmSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (clearAuth: boolean) => Promise<void>;
}

const REQUIRED_TEXT = 'BORRAR';

export function ResetConfirmSheet({
  visible,
  onClose,
  onConfirm,
}: ResetConfirmSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const [confirmText, setConfirmText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [clearAuth, setClearAuth] = useState(false);

  useEffect(() => {
    if (visible) setConfirmText('');
  }, [visible]);

  const isConfirmed = confirmText.trim().toUpperCase() === REQUIRED_TEXT;

  async function handleConfirm() {
    if (!isConfirmed) return;
    setIsLoading(true);
    try {
      await onConfirm(clearAuth);
      onClose();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo borrar los datos',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text style={[s.title, { color: colors.danger }]}>Borrar todos los datos</Text>
      <Text style={[s.warning, { color: colors.textPrimary }]}>
        Esta acción es permanente y no se puede deshacer. Se eliminarán:
      </Text>
      <View style={s.bulletList}>
        <Text style={[s.bullet, { color: colors.textSecondary }]}>• Las 4 cuentas y sus saldos</Text>
        <Text style={[s.bullet, { color: colors.textSecondary }]}>• Todos los gastos, depósitos y transferencias</Text>
        <Text style={[s.bullet, { color: colors.textSecondary }]}>• El historial de conceptos</Text>
        <Text style={[s.bullet, { color: colors.textSecondary }]}>• La planificación de gastos</Text>
      </View>
      <View style={s.authToggleRow}>
        <Text style={[s.authToggleLabel, { color: colors.textPrimary }]}>
          También borrar mi configuración de seguridad (PIN y biometría)
        </Text>
        <Switch
          value={clearAuth}
          onValueChange={setClearAuth}
          trackColor={{ false: colors.border, true: colors.danger }}
          thumbColor={colors.surface}
          disabled={isLoading}
        />
      </View>
      <Text style={[s.prompt, { color: colors.textPrimary }]}>
        Para confirmar, escribe{' '}
        <Text style={[s.required, { color: colors.danger }]}>{REQUIRED_TEXT}</Text>:
      </Text>
      <TextInput
        value={confirmText}
        onChangeText={setConfirmText}
        placeholder={REQUIRED_TEXT}
        placeholderTextColor={colors.textMuted}
        style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
        autoFocus
        autoCapitalize="characters"
        autoCorrect={false}
        editable={!isLoading}
      />
      <View style={s.actions}>
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            s.cancelButton,
            { backgroundColor: colors.surfaceAlt },
            pressed && s.pressed,
          ]}
        >
          <Text style={[s.cancelText, { color: colors.textPrimary }]}>Cancelar</Text>
        </Pressable>
        <Pressable
          onPress={() => void handleConfirm()}
          disabled={!isConfirmed || isLoading}
          style={({ pressed }) => [
            s.confirmButton,
            { backgroundColor: colors.danger },
            pressed && s.pressed,
            (!isConfirmed || isLoading) && s.disabled,
          ]}
        >
          <Text style={[s.confirmText, { color: '#FFFFFF' }]}>
            {isLoading ? 'Borrando…' : 'Borrar todo'}
          </Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1 },
  sheet: {
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.title,
  },
  warning: {
    ...typography.body,
  },
  bulletList: {
    gap: spacing.xs,
    paddingLeft: spacing.md,
  },
  bullet: {
    ...typography.body,
  },
  prompt: {
    ...typography.body,
  },
  required: {
    fontWeight: '700',
  },
  authToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  authToggleLabel: {
    ...typography.body,
    flex: 1,
  },
  input: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.button,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  confirmText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
