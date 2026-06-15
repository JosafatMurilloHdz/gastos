import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import { parseAmount } from '../../../utils/currency';

const DAY_LABELS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export interface RecurringPlanFormProps {
  initialConcepto?: string;
  initialMonto?: number;
  initialDias?: number[];
  isEditing: boolean;
  onSave: (data: { concepto: string; monto: number; diasSemana: number[] }) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}

export function RecurringPlanForm({
  initialConcepto = '',
  initialMonto = 0,
  initialDias = [],
  isEditing,
  onSave,
  onDelete,
  onCancel,
}: RecurringPlanFormProps): React.JSX.Element {
  const [concepto, setConcepto] = useState(initialConcepto);
  const [montoText, setMontoText] = useState(
    initialMonto > 0 ? initialMonto.toFixed(2) : '',
  );
  const [dias, setDias] = useState<number[]>(initialDias);
  const [isSaving, setIsSaving] = useState(false);

  function toggleDia(d: number) {
    setDias((current) =>
      current.includes(d) ? current.filter((x) => x !== d) : [...current, d],
    );
  }

  async function handleSave() {
    const conceptoTrim = concepto.trim();
    if (conceptoTrim.length === 0) {
      Alert.alert('Concepto requerido', 'Ingresa un nombre para el plan');
      return;
    }
    const monto = parseAmount(montoText);
    if (!Number.isFinite(monto) || monto <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0');
      return;
    }
    if (dias.length === 0) {
      Alert.alert('Días requeridos', 'Selecciona al menos un día de la semana');
      return;
    }
    setIsSaving(true);
    try {
      await onSave({ concepto: conceptoTrim, monto, diasSemana: [...dias].sort((a, b) => a - b) });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{isEditing ? 'Editar plan recurrente' : 'Nuevo plan recurrente'}</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Concepto</Text>
        <TextInput
          value={concepto}
          onChangeText={setConcepto}
          placeholder="ej. Camión ida"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          editable={!isSaving}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Monto previsto</Text>
        <TextInput
          value={montoText}
          onChangeText={setMontoText}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          editable={!isSaving}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Días de la semana</Text>
        <View style={styles.dayRow}>
          {DAY_LABELS.map((label, idx) => {
            const isActive = dias.includes(idx);
            return (
              <Pressable
                key={idx}
                onPress={() => toggleDia(idx)}
                disabled={isSaving}
                style={({ pressed }) => [
                  styles.dayChip,
                  isActive && styles.dayChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.dayText, isActive && styles.dayTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.hint}>
          {dias.length === 0
            ? 'Selecciona al menos un día'
            : dias.length === 7
              ? 'Todos los días'
              : `${dias.length} día${dias.length === 1 ? '' : 's'}`}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        {isEditing && onDelete ? (
          <Pressable
            onPress={onDelete}
            disabled={isSaving}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.deleteButtonText}>Eliminar</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={onCancel}
          disabled={isSaving}
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </Pressable>
        <Pressable
          onPress={() => void handleSave()}
          disabled={isSaving}
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.pressed,
            isSaving && styles.disabled,
          ]}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? '…' : isEditing ? 'Actualizar' : 'Guardar'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.accent,
  },
  heading: {
    ...typography.title,
    color: colors.textPrimary,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  dayRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dayChip: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  dayChipActive: {
    backgroundColor: colors.accent,
  },
  dayText: {
    ...typography.button,
    color: colors.textSecondary,
  },
  dayTextActive: {
    color: colors.chipActiveText,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  saveButtonText: {
    ...typography.button,
    color: colors.chipActiveText,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.danger,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  deleteButtonText: {
    ...typography.button,
    color: colors.danger,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
});
