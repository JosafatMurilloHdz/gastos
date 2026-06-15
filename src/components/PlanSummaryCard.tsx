import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';

export interface PlanSummaryCardProps {
  totalPlaneado: number;
  totalReal: number;
  totalDelta: number;
  dayCount: number;
}

export function PlanSummaryCard({
  totalPlaneado,
  totalReal,
  totalDelta,
  dayCount,
}: PlanSummaryCardProps): React.JSX.Element {
  const isOver = totalDelta > 0;
  const isUnder = totalDelta < 0;
  const isOnTarget = totalDelta === 0;
  const deltaColor = isOver
    ? colors.danger
    : isUnder
      ? colors.accent
      : colors.textPrimary;
  const usage =
    totalPlaneado > 0 ? Math.min((totalReal / totalPlaneado) * 100, 999) : 0;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>DIFERENCIA</Text>
      <Text style={[styles.main, { color: deltaColor }]}>
        {totalDelta >= 0 ? '+' : ''}
        {formatCurrency(totalDelta)}
      </Text>
      <Text style={styles.sublabel}>
        {isOnTarget
          ? 'En el plan exacto'
          : isUnder
            ? `${formatCurrency(Math.abs(totalDelta))} por debajo del plan`
            : `${formatCurrency(totalDelta)} por encima del plan`}
      </Text>

      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            {
              width: `${Math.min(usage, 100)}%`,
              backgroundColor: isOver
                ? colors.danger
                : isUnder
                  ? colors.accent
                  : colors.accent,
            },
          ]}
        />
      </View>
      <Text style={styles.usage}>
        {totalPlaneado > 0
          ? `${usage.toFixed(0)}% del plan usado`
          : 'Sin plan para estos días'}
      </Text>

      <View style={styles.divider} />

      <View style={styles.row}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Planeado</Text>
          <Text style={styles.metricValue}>{formatCurrency(totalPlaneado)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Real</Text>
          <Text style={styles.metricValue}>{formatCurrency(totalReal)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Días</Text>
          <Text style={styles.metricValue}>{dayCount}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    letterSpacing: 2,
  },
  main: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  sublabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  barTrack: {
    height: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  usage: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metric: {
    flex: 1,
    gap: 2,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
