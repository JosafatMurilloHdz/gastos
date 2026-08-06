import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
import { formatCurrency } from '../../../utils/currency';
import { ACCOUNT_LABELS } from '../../../constants';
import { formatTime, isToday } from '../../../utils/date';
import type { Movement } from '../../../types/models';

export interface MovementItemProps {
  movement: Movement;
  /**
   * Callback al tap. Si la pantalla provee uno, la fila se vuelve
   * clickable. UX1-3: por ahora sólo los gastos (`EXPENSE`) son
   * editables; depósitos y transferencias mantienen su comportamiento
   * de sólo-lectura (la edición de esos se cubre en UX2-3).
   */
  onPress?: () => void;
}

function getTransferConcept(
  movement: Extract<Movement, { type: 'TRANSFER' }>,
): string {
  if (movement.concepto) return movement.concepto;
  if (movement.origenTipo === 'TARJETA_DEBITO' && movement.destinoTipo === 'EFECTIVO') return 'Retiro de efectivo';
  if (movement.destinoTipo === 'AHORRO') return 'Para el ahorro';
  if (movement.destinoTipo === 'TARJETA_CREDITO') return 'Pago de crédito';
  if (movement.origenTipo === 'AHORRO') return 'Desde ahorro';
  return `A ${ACCOUNT_LABELS[movement.destinoTipo]}`;
}

export function MovementItem({ movement, onPress }: MovementItemProps): React.JSX.Element {
  const { colors } = useTheme();
  const dayHint = isToday(movement.fecha) ? 'hoy' : movement.fecha;
  const timeStr = formatTime(movement.createdAt);

  if (movement.type === 'EXPENSE') {
    const row = (
      <View style={[s.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[s.iconWrap, { backgroundColor: colors.dangerMuted }]}>
          <Text style={[s.iconText, { color: colors.danger }]}>−</Text>
        </View>
        <View style={s.body}>
          <Text style={[s.concept, { color: colors.textPrimary }]} numberOfLines={1}>
            {movement.concepto || 'Sin concepto'}
          </Text>
          <Text style={[s.time, { color: colors.textMuted }]}>
            {timeStr} · {ACCOUNT_LABELS[movement.cuentaTipo]} · {dayHint}
          </Text>
        </View>
        <Text style={[s.amount, { color: colors.danger }]}>
          −{formatCurrency(movement.monto)}
        </Text>
      </View>
    );
    if (!onPress) return row;
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Editar gasto ${movement.concepto || 'sin concepto'} de ${formatCurrency(movement.monto)}`}
        style={({ pressed }) => [pressed && s.pressed]}
      >
        {row}
      </Pressable>
    );
  }

  if (movement.type === 'DEPOSIT') {
    const isCreditPayment = movement.cuentaTipo === 'TARJETA_CREDITO';
    const concept =
      movement.concepto ??
      (isToday(movement.fecha) && isCreditPayment
        ? `Pago a ${ACCOUNT_LABELS[movement.cuentaTipo]}`
        : `Depósito a ${ACCOUNT_LABELS[movement.cuentaTipo]}`);
    
    const row = (
      <View style={[s.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[s.iconWrap, { backgroundColor: colors.accentMuted }]}>
          <Text style={[s.iconText, { color: colors.accent }]}>+</Text>
        </View>
        <View style={s.body}>
          <Text style={[s.concept, { color: colors.textPrimary }]} numberOfLines={1}>{concept}</Text>
          <Text style={[s.time, { color: colors.textMuted }]}>
            {timeStr} · {ACCOUNT_LABELS[movement.cuentaTipo]} · {dayHint}
          </Text>
        </View>
        <Text style={[s.amount, { color: colors.accent }]}>
          +{formatCurrency(movement.monto)}
        </Text>
      </View>
    );
    if (!onPress) return row;
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Editar depósito ${concept} de ${formatCurrency(movement.monto)}`}
        style={({ pressed }) => [pressed && s.pressed]}
      >
        {row}
      </Pressable>
    );
  }

  const concept = getTransferConcept(movement);
  const row = (
    <View style={[s.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[s.iconWrap, { backgroundColor: colors.warningMuted }]}>
        <Text style={[s.iconText, { color: colors.warning }]}>→</Text>
      </View>
      <View style={s.body}>
        <Text style={[s.concept, { color: colors.textPrimary }]} numberOfLines={1}>{concept}</Text>
        <Text style={[s.time, { color: colors.textMuted }]}>
          {timeStr} · {ACCOUNT_LABELS[movement.origenTipo]} → {ACCOUNT_LABELS[movement.destinoTipo]} · {dayHint}
        </Text>
      </View>
      <Text style={[s.amount, { color: colors.warning }]}>
        −{formatCurrency(movement.monto)}
      </Text>
    </View>
  );
  if (!onPress) return row;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Editar traspaso ${concept} de ${formatCurrency(movement.monto)}`}
      style={({ pressed }) => [pressed && s.pressed]}
    >
      {row}
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: { width: 40, height: 40, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 22, fontWeight: '700' },
  body: { flex: 1, gap: 2 },
  concept: { ...typography.body },
  time: { ...typography.caption },
  amount: { ...typography.body, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
