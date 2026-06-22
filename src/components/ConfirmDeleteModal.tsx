import React, { useCallback, useEffect, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useSheetSpring } from '../hooks/useSheetSpring';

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
 * - Usa el mismo `useSheetSpring` que el resto de los Sheets: sube con
 *   rebote (efecto consistente con TransferSheet, ResetConfirmSheet,
 *   RestoreConfirmSheet).
 * - Backdrop opacado y táctil (tap fuera cierra).
 * - Mensaje + dos botones flex.
 * - Mientras se ejecuta `onConfirm`, botón confirmar loading (`…`) y
 *   ambos deshabilitados hasta que termine.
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
  const { translateY } = useSheetSpring(visible);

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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[s.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.flex}
        >
          <Animated.View style={{ transform: [{ translateY }] }}>
            <Pressable
              style={[s.sheet, { backgroundColor: colors.surface }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[s.handle, { backgroundColor: colors.border }]} />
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
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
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