import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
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
  const label = isToday(fecha) ? 'Hoy' : formatDateLong(fecha);
  return (
    <View style={styles.container}>
      <Text style={styles.date}>{label}</Text>
      {summary ? (
        <View style={styles.metrics}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Gastado</Text>
            <Text style={styles.metricValueExpense}>
              {formatCurrency(summary.gastado)}
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Depósitos</Text>
            <Text style={styles.metricValueDeposit}>
              {formatCurrency(summary.depositado)}
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Neto</Text>
            <Text
              style={
                summary.neto >= 0
                  ? styles.metricValueDeposit
                  : styles.metricValueExpense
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

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  date: {
    ...typography.title,
    color: colors.textPrimary,
  },
  metrics: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metric: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValueExpense: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.danger,
    marginTop: spacing.xs,
  },
  metricValueDeposit: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent,
    marginTop: spacing.xs,
  },
});
