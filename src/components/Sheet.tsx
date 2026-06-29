import React from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useTheme, radii, spacing } from '../theme';
import { useSheetSpring } from '../hooks/useSheetSpring';

/**
 * NEC-019: shell compartido para sheets (modal bottom-sheet).
 *
 * Antes, 4 sheets (`ConfirmDeleteModal`, `TransferSheet`,
 * `ResetConfirmSheet`, `RestoreConfirmSheet`) repetían
 * idénticas ~25 líneas de Modal + Pressable backdrop +
 * KeyboardAvoidingView + Animated.View translateY +
 * Pressable sheet + handle. Aquí se centraliza el shell.
 *
 * API:
 * - `visible: boolean` — muestra/oculta el sheet.
 * - `onClose: () => void` — invocado al tap en el backdrop
 *   (si `dismissOnBackdrop=true`) o al back de Android.
 * - `dismissOnBackdrop: boolean = true` — `false` para
 *   sheets que requieren acción explícita (no aplica a los 4
 *   sheets refactorizados; queda como flag para futuro).
 * - `children: ReactNode` — el contenido del sheet (incluye
 *   el handle si el caller lo quiere; el shell NO dibuja handle
 *   propio para máxima flexibilidad).
 *
 * NO se incluyen aquí: `EditExpenseSheet` y `PinConfirmModal`
 * porque tienen layouts muy distintos (un Modal anidado para el
 * date picker, y un PinPad embebido respectivamente). Refactorizar
 * esos requeriría una API más rica (slots para header, body, footer
 * separados) que no se justifica.
 */
export interface SheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  dismissOnBackdrop?: boolean;
  maxHeight?: `${number}%` | number;
}

export function Sheet({
  visible,
  onClose,
  children,
  dismissOnBackdrop = true,
  maxHeight = '90%',
}: SheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const { translateY } = useSheetSpring(visible);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={dismissOnBackdrop ? onClose : undefined}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
      >
        <KeyboardAvoidingView
          // UX-fix 2026-06-26: antes el KAV estaba deshabilitado en
          // Android (`behavior=undefined`), lo que dejaba los inputs
          // (TextInput de TransferSheet, EditExpenseSheet, etc.)
          // tapados por el teclado. `behavior="height"` reduce el
          // alto del contenedor padre cuando aparece el teclado,
          // forzando a los hijos a reorganizarse.
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <Animated.View style={{ transform: [{ translateY }] }}>
            <Pressable
              style={[styles.sheet, { backgroundColor: colors.surface, maxHeight }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              {children}
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
});
