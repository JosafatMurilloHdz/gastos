import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { Sheet } from './Sheet';

export interface ConfirmDeleteModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

/**
 * Modal reutilizable de confirmación destructiva. Reemplaza los
 * `Alert.alert('Eliminar…', '…', [Cancelar, { destructive, onPress }])`
 * que están duplicados en `CatalogScreen.handleDelete` y
 * `PlannedExpensesScreen.handleDelete`.
 *
 * NEC-019: el shell (Modal + backdrop + KeyboardAvoidingView +
 * translateY + Pressable sheet + handle) está en `Sheet`. Aquí
 * solo el contenido (título + mensaje + acciones).
 */
export function ConfirmDeleteModal({
  visible,
  title,
  message,
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onClose,
}: ConfirmDeleteModalProps): React.JSX.Element {
  const { colors } = useTheme();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!visible) setIsLoading(false);
  }, [visible]);

  const handleConfirm = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      // El caller decide cómo mostrar el error; aquí sólo limpiamos.
      setIsLoading(false);
    }
  }, [isLoading, onConfirm, onClose]);

  return (
    <Sheet visible={visible} onClose={isLoading ? () => {} : onClose} dismissOnBackdrop={!isLoading}>
      <Text style={[s.title, { color: colors.danger }]}>{title}</Text>
      <Text style={[s.message, { color: colors.textPrimary }]}>
        {message}
      </Text>
      <View style={s.actions}>
        <Pressable
          onPress={onClose}
          disabled={isLoading}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
          style={({ pressed }) => [
            s.cancelButton,
            { backgroundColor: colors.surfaceAlt },
            pressed && s.pressed,
          ]}
        >
          <Text style={[s.cancelText, { color: colors.textPrimary }]}>
            {cancelLabel}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => void handleConfirm()}
          disabled={isLoading}
          accessibilityRole="button"
          accessibilityLabel={confirmLabel}
          accessibilityState={{ disabled: isLoading }}
          style={({ pressed }) => [
            s.confirmButton,
            { backgroundColor: colors.danger },
            pressed && s.pressed,
            isLoading && s.disabled,
          ]}
        >
          <Text style={[s.confirmText, { color: '#FFFFFF' }]}>
            {isLoading ? '…' : confirmLabel}
          </Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const s = StyleSheet.create({
  title: {
    ...typography.title,
  },
  message: {
    ...typography.body,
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