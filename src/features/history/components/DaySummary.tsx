import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
import { formatCurrency } from '../../../utils/currency';
import { formatDateLong, isToday } from '../../../utils/date';
import type { DailySummary as DailySummaryType } from '../../../types/models';

export interface DaySummaryProps {
  fecha: string;
  summary?: DailySummaryType;
}

export function DaySummary({
  fecha,
  summary,
}: DaySummaryProps): React.JSX.Element {
  const { colors } = useTheme();
  const label = isToday(fecha) ? 'Hoy' : formatDateLong(fecha);
  return (
    <View style={s.container}>
      <Text style={[s.date, { color: colors.textPrimary }]}>{label}</Text>
      {summary ? (
        <View style={s.metrics}>
          <View style={[s.metric, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Gastado</Text>
            <Text style={[s.metricValueExpense, { color: colors.danger }]}>
              {formatCurrency(summary.gastado)}
            </Text>
          </View>
          <View style={[s.metric, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Depósitos</Text>
            <Text style={[s.metricValueDeposit, { color: colors.accent }]}>
              {formatCurrency(summary.depositado)}
            </Text>
          </View>
          <View style={[s.metric, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Neto</Text>
            <Text
              style={
                summary.neto >= 0
                  ? [s.metricValueDeposit, { color: colors.accent }]
                  : [s.metricValueExpense, { color: colors.danger }]
              }
            >
              {formatCurrency(summary.neto)}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  date: {
    ...typography.title,
  },
  metrics: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metric: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  metricLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValueExpense: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  metricValueDeposit: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
});
