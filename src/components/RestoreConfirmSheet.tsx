import React, { useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useSheetSpring } from '../hooks/useSheetSpring';
import type { BackupSummary } from '../types/backup';

// VUL-020: palabra mágica de confirmación para restaurar. Mismo
// patrón que `ResetConfirmSheet` (que usa "BORRAR"). El usuario
// debe escribirla textualmente para habilitar el botón "Aceptar".
// Decisión documentada en PENDIENTES.md VUL-020 y AGENTS.md §4.11.
const REQUIRED_TEXT = 'RESTAURAR';

export interface RestoreConfirmSheetProps {
  visible: boolean;
  pendingSummary: BackupSummary | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function RestoreConfirmSheet({
  visible,
  pendingSummary,
  onClose,
  onConfirm,
}: RestoreConfirmSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const { translateY } = useSheetSpring(visible);

  const isConfirmEnabled = confirmText.trim() === REQUIRED_TEXT;

  async function handleConfirm() {
    if (isLoading) return;
    if (!isConfirmEnabled) {
      Alert.alert(
        'Confirmación requerida',
        `Escribe "${REQUIRED_TEXT}" (en mayúsculas) para continuar.`,
      );
      return;
    }
    setIsLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo restaurar el respaldo',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={[s.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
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
            <Text style={[s.title, { color: colors.danger }]}>Restaurar respaldo</Text>
            <Text style={[s.warning, { color: colors.textPrimary }]}>
              Esta acción reemplazará TODOS los datos actuales por los del archivo.
              No se puede deshacer.
            </Text>

            {pendingSummary ? (
              <View style={[s.summary, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={[s.summaryTitle, { color: colors.textSecondary }]}>
                  Contenido del respaldo
                </Text>
                <SummaryRow label="Versión del esquema" value={String(pendingSummary.schemaVersion)} />
                <SummaryRow label="App de origen" value={pendingSummary.appVersion} />
                <SummaryRow label="Exportado" value={pendingSummary.exportedAt} />
                <View style={s.divider} />
                <SummaryRow label="Cuentas" value={String(pendingSummary.counts.cuentas)} />
                <SummaryRow label="Gastos reales" value={String(pendingSummary.counts.gastosReales)} />
                <SummaryRow label="Depósitos" value={String(pendingSummary.counts.depositos)} />
                <SummaryRow label="Transferencias" value={String(pendingSummary.counts.transferencias)} />
                <SummaryRow label="Gastos previstos" value={String(pendingSummary.counts.gastosPrevistos)} />
                <SummaryRow label="Conceptos (historial)" value={String(pendingSummary.counts.conceptos)} />
                <SummaryRow label="Catálogo" value={String(pendingSummary.counts.catalogoConceptos)} />
                <SummaryRow label="Planes recurrentes" value={String(pendingSummary.counts.planesRecurrentes)} />
                <View style={s.divider} />
                <SummaryRow label="Total de filas" value={String(pendingSummary.totalRows)} bold />
              </View>
            ) : null}

            <ScrollView style={s.scrollHint} contentContainerStyle={s.scrollHintContent}>
              <Text style={[s.prompt, { color: colors.textPrimary }]}>
                ¿Deseas continuar con la restauración? Esta acción
                reemplazará TODOS los datos actuales.
              </Text>
            </ScrollView>

            <View style={s.confirmBlock}>
              <Text style={[s.confirmLabel, { color: colors.textSecondary }]}>
                Para confirmar, escribe «{REQUIRED_TEXT}» en mayúsculas:
              </Text>
              <TextInput
                value={confirmText}
                onChangeText={setConfirmText}
                placeholder={REQUIRED_TEXT}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                editable={!isLoading}
                style={[
                  s.input,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.inputBg,
                    borderColor: isConfirmEnabled
                      ? colors.danger
                      : colors.border,
                  },
                ]}
                accessibilityLabel="Escribe RESTAURAR para confirmar"
                accessibilityHint="Escribe RESTAURAR en mayúsculas para habilitar el botón de aceptar"
              />
            </View>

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
                disabled={isLoading || !isConfirmEnabled}
                style={({ pressed }) => [
                  s.confirmButton,
                  { backgroundColor: colors.danger },
                  pressed && s.pressed,
                  (isLoading || !isConfirmEnabled) && s.disabled,
                ]}
              >
                <Text style={[s.confirmText, { color: '#FFFFFF' }]}>
                  {isLoading ? 'Restaurando…' : 'Aceptar'}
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

interface SummaryRowProps {
  label: string;
  value: string;
  bold?: boolean;
}

function SummaryRow({ label, value, bold }: SummaryRowProps): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <View style={s.row}>
      <Text style={[s.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text
        style={[
          s.rowValue,
          { color: colors.textPrimary },
          bold && { fontWeight: '700' },
        ]}
      >
        {value}
      </Text>
    </View>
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
    maxHeight: '90%',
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
  summary: {
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.xs,
  },
  summaryTitle: {
    ...typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    ...typography.caption,
  },
  rowValue: {
    ...typography.caption,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'transparent',
    marginVertical: spacing.xs,
  },
  scrollHint: {
    maxHeight: 60,
  },
  scrollHintContent: {
    paddingBottom: 0,
  },
  prompt: {
    ...typography.body,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  confirmBlock: {
    gap: spacing.xs,
  },
  confirmLabel: {
    ...typography.caption,
  },
  input: {
    ...typography.body,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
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
