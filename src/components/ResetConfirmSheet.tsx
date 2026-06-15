import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radii, spacing, typography } from '../theme';

export interface ResetConfirmSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

const REQUIRED_TEXT = 'BORRAR';

export function ResetConfirmSheet({
  visible,
  onClose,
  onConfirm,
}: ResetConfirmSheetProps): React.JSX.Element {
  const [confirmText, setConfirmText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) setConfirmText('');
  }, [visible]);

  const isConfirmed = confirmText.trim().toUpperCase() === REQUIRED_TEXT;

  async function handleConfirm() {
    if (!isConfirmed) return;
    setIsLoading(true);
    try {
      await onConfirm();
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
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <Text style={styles.title}>Borrar todos los datos</Text>
            <Text style={styles.warning}>
              Esta acción es permanente y no se puede deshacer. Se eliminarán:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bullet}>• Las 4 cuentas y sus saldos</Text>
              <Text style={styles.bullet}>• Todos los gastos, depósitos y transferencias</Text>
              <Text style={styles.bullet}>• El historial de conceptos</Text>
              <Text style={styles.bullet}>• La planificación de gastos</Text>
            </View>
            <Text style={styles.prompt}>
              Para confirmar, escribe{' '}
              <Text style={styles.required}>{REQUIRED_TEXT}</Text>:
            </Text>
            <TextInput
              value={confirmText}
              onChangeText={setConfirmText}
              placeholder={REQUIRED_TEXT}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoFocus
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!isLoading}
            />
            <View style={styles.actions}>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={() => void handleConfirm()}
                disabled={!isConfirmed || isLoading}
                style={({ pressed }) => [
                  styles.confirmButton,
                  pressed && styles.pressed,
                  (!isConfirmed || isLoading) && styles.disabled,
                ]}
              >
                <Text style={styles.confirmText}>
                  {isLoading ? 'Borrando…' : 'Borrar todo'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.danger,
  },
  warning: {
    ...typography.body,
    color: colors.textPrimary,
  },
  bulletList: {
    gap: spacing.xs,
    paddingLeft: spacing.md,
  },
  bullet: {
    ...typography.body,
    color: colors.textSecondary,
  },
  prompt: {
    ...typography.body,
    color: colors.textPrimary,
  },
  required: {
    fontWeight: '700',
    color: colors.danger,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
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
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: colors.danger,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  confirmText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
