import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import { formatCurrency, parseAmount } from '../../../utils/currency';
import type { CatalogoConcepto } from '../../../types/models';

export interface CatalogItemProps {
  item: CatalogoConcepto;
  onUpdateMonto: (id: string, nuevoMonto: number) => Promise<void>;
  onDelete: (id: string) => void;
}

export function CatalogItem({
  item,
  onUpdateMonto,
  onDelete,
}: CatalogItemProps): React.JSX.Element {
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

  return (
    <View style={[styles.card, item.activo === 0 && styles.cardInactive]}>
      <View style={styles.headerRow}>
        <Text style={[styles.nombre, item.activo === 0 && styles.textInactive]}>
          {item.nombre}
        </Text>
        {isEditing ? (
          <View style={styles.editRow}>
            <TextInput
              value={draftMonto}
              onChangeText={setDraftMonto}
              keyboardType="decimal-pad"
              style={styles.editInput}
              editable={!isSaving}
              autoFocus
            />
            <Pressable
              onPress={() => void handleSave()}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.smallButton,
                styles.saveButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.saveButtonText}>Guardar</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setDraftMonto(item.montoSugerido.toFixed(2));
                setIsEditing(false);
              }}
              style={({ pressed }) => [
                styles.smallButton,
                styles.cancelButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={[styles.monto, item.activo === 0 && styles.textInactive]}>
            {formatCurrency(item.montoSugerido)}
          </Text>
        )}
      </View>

      {!isEditing ? (
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => setIsEditing(true)}
            style={({ pressed }) => [styles.actionChip, pressed && styles.pressed]}
          >
            <Text style={styles.actionText}>Editar monto</Text>
          </Pressable>
          <Pressable
            onPress={() => onDelete(item.id)}
            style={({ pressed }) => [styles.actionChip, pressed && styles.pressed]}
          >
            <Text style={[styles.actionText, styles.deleteText]}>Eliminar</Text>
          </Pressable>
        </View>
      ) : null}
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
    borderColor: colors.border,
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
    color: colors.textPrimary,
    flex: 1,
    textTransform: 'capitalize',
  },
  textInactive: {
    color: colors.textMuted,
  },
  monto: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.accent,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editInput: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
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
  saveButton: {
    backgroundColor: colors.accent,
  },
  saveButtonText: {
    ...typography.caption,
    color: colors.chipActiveText,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: colors.surfaceAlt,
  },
  cancelButtonText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionChip: {
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
  },
  actionText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  deleteText: {
    color: colors.danger,
  },
  pressed: { opacity: 0.7 },
});
