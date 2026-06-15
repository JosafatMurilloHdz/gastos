import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import { formatCurrency } from '../../../utils/currency';
import { ACCOUNT_LABELS } from '../../../constants';
import { formatTime, isToday } from '../../../utils/date';
import type { Movement } from '../../../types/models';

export interface MovementItemProps {
  movement: Movement;
}

function getTransferConcept(
  movement: Extract<Movement, { type: 'TRANSFER' }>,
): string {
  if (movement.concepto) return movement.concepto;
  if (movement.destinoTipo === 'AHORRO') return 'Para el ahorro';
  if (movement.destinoTipo === 'TARJETA_CREDITO') return 'Pago de crédito';
  if (movement.origenTipo === 'AHORRO') return 'Desde ahorro';
  return `A ${ACCOUNT_LABELS[movement.destinoTipo]}`;
}

export function MovementItem({ movement }: MovementItemProps): React.JSX.Element {
  const dayHint = isToday(movement.fecha) ? 'hoy' : movement.fecha;
  const timeStr = formatTime(movement.createdAt);

  if (movement.type === 'EXPENSE') {
    return (
      <View style={styles.row}>
        <View style={[styles.iconWrap, styles.iconExpense]}>
          <Text style={[styles.iconText, { color: colors.danger }]}>−</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.concept} numberOfLines={1}>{movement.concepto}</Text>
          <Text style={styles.time}>
            {timeStr} · {ACCOUNT_LABELS[movement.cuentaTipo]} · {dayHint}
          </Text>
        </View>
        <Text style={[styles.amount, { color: colors.danger }]}>
          −{formatCurrency(movement.monto)}
        </Text>
      </View>
    );
  }

  if (movement.type === 'DEPOSIT') {
    const isCreditPayment = movement.cuentaTipo === 'TARJETA_CREDITO';
    const concept =
      movement.concepto ??
      (isToday(movement.fecha) && isCreditPayment
        ? `Pago a ${ACCOUNT_LABELS[movement.cuentaTipo]}`
        : `Depósito a ${ACCOUNT_LABELS[movement.cuentaTipo]}`);
    return (
      <View style={styles.row}>
        <View style={[styles.iconWrap, styles.iconDeposit]}>
          <Text style={[styles.iconText, { color: colors.accent }]}>+</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.concept} numberOfLines={1}>{concept}</Text>
          <Text style={styles.time}>
            {timeStr} · {ACCOUNT_LABELS[movement.cuentaTipo]} · {dayHint}
          </Text>
        </View>
        <Text style={[styles.amount, { color: colors.accent }]}>
          +{formatCurrency(movement.monto)}
        </Text>
      </View>
    );
  }

  const concept = getTransferConcept(movement);
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, styles.iconTransfer]}>
        <Text style={[styles.iconText, { color: colors.warning }]}>→</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.concept} numberOfLines={1}>{concept}</Text>
        <Text style={styles.time}>
          {timeStr} · {ACCOUNT_LABELS[movement.origenTipo]} → {ACCOUNT_LABELS[movement.destinoTipo]} · {dayHint}
        </Text>
      </View>
      <Text style={[styles.amount, { color: colors.warning }]}>
        −{formatCurrency(movement.monto)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.md,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  iconWrap: { width: 40, height: 40, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  iconExpense: { backgroundColor: '#3A1F1F' },
  iconDeposit: { backgroundColor: '#1E3A2A' },
  iconTransfer: { backgroundColor: '#3A2F1F' },
  iconText: { fontSize: 22, fontWeight: '700' },
  body: { flex: 1, gap: 2 },
  concept: { ...typography.body, color: colors.textPrimary },
  time: { ...typography.caption, color: colors.textMuted },
  amount: { ...typography.body, fontWeight: '700' },
});
