import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
import { classifyDelta, formatCurrency } from '../../../utils/currency';
import { formatDateLong, isToday } from '../../../utils/date';
import type { PlannedVsActualDay } from '../../../types/models';
import { ComparisonRow } from './ComparisonRow';

export interface DayComparisonCardProps {
  day: PlannedVsActualDay;
}

/**
 * Tarjeta de un día: header con fecha + delta del día, lista de
 * `ComparisonRow` (uno por concepto con barras planeado/real) y un
 * subtotal al pie.
 */
export function DayComparisonCard({ day }: DayComparisonCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const dateLabel = isToday(day.fecha)
    ? `Hoy · ${formatDateLong(day.fecha)}`
    : formatDateLong(day.fecha);
  const isEmpty = day.items.length === 0;
  // BUG-018: usar classifyDelta (EPS=0.005) en vez de comparar
  // `totalDelta === 0` directamente. Ver `src/utils/currency.ts`.
  const { isOver } = classifyDelta(day.totalDelta);
  const deltaColor = isOver
    ? colors.danger
    : day.totalDelta < -0.005
      ? colors.accent
      : colors.textPrimary;

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={s.headerRow}>
        <Text style={[s.date, { color: colors.textPrimary }]}>{dateLabel}</Text>
        <Text style={[s.delta, { color: deltaColor }]}>
          {day.totalDelta >= 0 ? '+' : ''}
          {formatCurrency(day.totalDelta)}
        </Text>
      </View>

      {isEmpty ? (
        <Text style={[s.empty, { color: colors.textMuted }]}>
          Sin plan ni gastos para este día.
        </Text>
      ) : (
        <View style={s.itemsList}>
          {day.items.map((item, i) => (
            <ComparisonRow key={`${item.concepto}-${i}`} item={item} />
          ))}
        </View>
      )}

      <View style={[s.subtotalRow, { borderTopColor: colors.border }]}>
        <Text style={[s.subtotalLabel, { color: colors.textMuted }]}>Total del día</Text>
        <Text style={[s.subtotalText, { color: colors.textPrimary }]}>
          {formatCurrency(day.totalPlaneado)}
          <Text style={[s.slash, { color: colors.textMuted }]}>  /  </Text>
          {formatCurrency(day.totalReal)}
        </Text>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  date: {
    ...typography.body,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  delta: {
    fontSize: 18,
    fontWeight: '800',
  },
  empty: {
    ...typography.caption,
    fontStyle: 'italic',
  },
  itemsList: {
    gap: spacing.md,
  },
  subtotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  subtotalLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtotalText: {
    ...typography.body,
    fontWeight: '700',
  },
  slash: {
    fontWeight: '400',
  },
});
