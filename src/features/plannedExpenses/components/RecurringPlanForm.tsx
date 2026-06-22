import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
import { FormField } from '../../../components/FormField';
import { SmallButton } from '../../../components/SmallButton';
import { parseAmount } from '../../../utils/currency';

const DAY_LABELS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export interface RecurringPlanFormProps {
  initialConcepto?: string;
  initialMonto?: number;
  initialDias?: number[];
  isEditing: boolean;
  onSave: (data: { concepto: string; monto: number; diasSemana: number[] }) => Promise<void>;
  onDelete?: () => void;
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
  const { colors } = useTheme();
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
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
      <Text style={[s.heading, { color: colors.textPrimary }]}>{isEditing ? 'Editar plan recurrente' : 'Nuevo plan recurrente'}</Text>

      <FormField
        label="Concepto"
        value={concepto}
        onChangeText={setConcepto}
        placeholder="ej. Camión ida"
        editable={!isSaving}
      />

      <FormField
        label="Monto previsto"
        value={montoText}
        onChangeText={setMontoText}
        placeholder="0.00"
        keyboardType="decimal-pad"
        editable={!isSaving}
      />

      <View style={s.field}>
        <Text style={[s.label, { color: colors.textSecondary }]}>Días de la semana</Text>
        <View style={s.dayRow}>
          {DAY_LABELS.map((dayLabel, idx) => {
            const isActive = dias.includes(idx);
            return (
              <Pressable
                key={idx}
                onPress={() => toggleDia(idx)}
                disabled={isSaving}
                accessibilityRole="checkbox"
                accessibilityLabel={`Día ${dayLabel}`}
                accessibilityState={{ checked: isActive, disabled: isSaving }}
                style={({ pressed }) => [
                  s.dayChip,
                  { backgroundColor: isActive ? colors.accent : colors.surfaceAlt },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.dayText, { color: isActive ? colors.chipActiveText : colors.textSecondary }]}>
                  {dayLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[s.hint, { color: colors.textMuted }]}>
          {dias.length === 0
            ? 'Selecciona al menos un día'
            : dias.length === 7
              ? 'Todos los días'
              : `${dias.length} día${dias.length === 1 ? '' : 's'}`}
        </Text>
      </View>

      <View style={s.actionsRow}>
        {isEditing && onDelete ? (
          <SmallButton
            label="Eliminar"
            variant="danger"
            onPress={onDelete}
            disabled={isSaving}
          />
        ) : null}
        <SmallButton
          label="Cancelar"
          variant="secondary"
          onPress={onCancel}
          disabled={isSaving}
        />
        <SmallButton
          label={isEditing ? 'Actualizar' : 'Guardar'}
          variant="primary"
          onPress={() => void handleSave()}
          disabled={isSaving}
          loading={isSaving}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  heading: {
    ...typography.title,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  input: {
    ...typography.body,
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
    alignItems: 'center',
  },
  dayText: {
    ...typography.button,
    fontSize: 14,
  },
  hint: {
    ...typography.caption,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  saveButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  saveButtonText: {
    ...typography.button,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    ...typography.button,
  },
  deleteButton: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  deleteButtonText: {
    ...typography.button,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
});
