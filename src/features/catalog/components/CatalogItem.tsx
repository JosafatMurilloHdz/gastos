import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
import { formatCurrency, parseAmount } from '../../../utils/currency';
import type { CatalogoConcepto } from '../../../types/models';

export interface CatalogItemProps {
  item: CatalogoConcepto;
  onUpdateMonto: (id: string, nuevoMonto: number) => Promise<void>;
  onDelete: (id: string) => void;
  onReactivate: (id: string) => Promise<void>;
}

export function CatalogItem({
  item,
  onUpdateMonto,
  onDelete,
  onReactivate,
}: CatalogItemProps): React.JSX.Element {
  const { colors } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [draftMonto, setDraftMonto] = useState(item.montoSugerido.toFixed(2));
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    const monto = parseAmount(draftMonto);
    if (!Number.isFinite(monto) || monto <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0');
      return;
    }
    setIsSaving(true);
    try {
      await onUpdateMonto(item.id, monto);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  }

  const isInactive = item.activo === 0;

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }, item.activo === 0 && s.cardInactive]}>
      <View style={s.headerRow}>
        <Text style={[s.nombre, { color: colors.textPrimary }, item.activo === 0 && { color: colors.textMuted }]}>
          {item.nombre}
        </Text>
        {isEditing ? (
          <View style={s.editRow}>
            <TextInput
              value={draftMonto}
              onChangeText={setDraftMonto}
              keyboardType="decimal-pad"
              style={[s.editInput, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
              editable={!isSaving}
              autoFocus
            />
            <Pressable
              onPress={() => void handleSave()}
              disabled={isSaving}
              accessibilityRole="button"
              accessibilityLabel="Guardar monto sugerido"
              accessibilityState={{ disabled: isSaving }}
              style={({ pressed }) => [
                s.smallButton,
                { backgroundColor: colors.accent },
                pressed && s.pressed,
              ]}
            >
              <Text style={[s.saveButtonText, { color: colors.chipActiveText }]}>Guardar</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setDraftMonto(item.montoSugerido.toFixed(2));
                setIsEditing(false);
              }}
              accessibilityRole="button"
              accessibilityLabel="Cancelar edición"
              style={({ pressed }) => [
                s.smallButton,
                { backgroundColor: colors.surfaceAlt },
                pressed && s.pressed,
              ]}
            >
              <Text style={[s.cancelButtonText, { color: colors.textPrimary }]}>Cancelar</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={[s.monto, { color: colors.accent }, item.activo === 0 && { color: colors.textMuted }]}>
            {formatCurrency(item.montoSugerido)}
          </Text>
        )}
      </View>

      {!isEditing ? (
        <View style={s.actionsRow}>
          <Pressable
            onPress={() => setIsEditing(true)}
            accessibilityRole="button"
            accessibilityLabel="Editar monto sugerido"
            style={({ pressed }) => [s.actionChip, { backgroundColor: colors.surfaceAlt }, pressed && s.pressed]}
          >
            <Text style={[s.actionText, { color: colors.textPrimary }]}>Editar monto</Text>
          </Pressable>
          {isInactive ? (
            <Pressable
              onPress={() => void onReactivate(item.id)}
              accessibilityRole="button"
              accessibilityLabel="Reactivar concepto del catálogo"
              style={({ pressed }) => [s.actionChip, { backgroundColor: colors.accent }, pressed && s.pressed]}
            >
              <Text style={[s.actionText, { color: colors.chipActiveText }]}>Reactivar</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => onDelete(item.id)}
            accessibilityRole="button"
            accessibilityLabel="Eliminar concepto del catálogo"
            style={({ pressed }) => [s.actionChip, { backgroundColor: colors.surfaceAlt }, pressed && s.pressed]}
          >
            <Text style={[s.actionText, { color: colors.danger }]}>Eliminar</Text>
          </Pressable>
        </View>
      ) : null}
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
  cardInactive: {
    opacity: 0.5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  nombre: {
    ...typography.title,
    flex: 1,
    textTransform: 'capitalize',
  },
  monto: {
    fontSize: 24,
    fontWeight: '700',
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editInput: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 90,
  },
  smallButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  saveButtonText: {
    ...typography.caption,
    fontWeight: '700',
  },
  cancelButtonText: {
    ...typography.caption,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
  },
  actionText: {
    ...typography.caption,
    fontWeight: '600',
  },
  pressed: { opacity: 0.7 },
});
