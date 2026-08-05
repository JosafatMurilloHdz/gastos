import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { classifyDelta, formatCurrency } from '../utils/currency';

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
  const { colors } = useTheme();
  // BUG-018: usar `classifyDelta` (EPS = 0.005) en vez de comparar
  // `totalDelta === 0` directamente. Con REAL de SQLite, las
  // operaciones de suma/resta acumulan imprecisión y un delta
  // teóricamente cero puede ser ±1e-14, mostrando "por encima del
  // plan" con $0.00.
  const { isOver, isUnder, isOnTarget } = classifyDelta(totalDelta);
  const deltaColor = isOver
    ? colors.danger
    : isUnder
      ? colors.accent
      : colors.textPrimary;
  const usage =
    totalPlaneado > 0 ? (totalReal / totalPlaneado) * 100 : 0;

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[s.label, { color: colors.textSecondary }]}>DIFERENCIA</Text>
      <Text style={[s.main, { color: deltaColor }]}>
        {totalDelta >= 0 ? '+' : ''}
        {formatCurrency(totalDelta)}
      </Text>
      <Text style={[s.sublabel, { color: colors.textMuted }]}>
        {isOnTarget
          ? 'En el plan exacto'
          : isUnder
            ? `${formatCurrency(Math.abs(totalDelta))} por debajo del plan`
            : `${formatCurrency(totalDelta)} por encima del plan`}
      </Text>

      <View style={[s.barTrack, { backgroundColor: colors.surfaceAlt }]}>
        <View
          style={[
            s.barFill,
            {
              width: `${Math.min(usage, 100)}%`,
              backgroundColor: isOver
                ? colors.danger
                : colors.accent,
            },
          ]}
        />
      </View>
      <Text style={[s.usage, { color: colors.textMuted }]}>
        {totalPlaneado > 0
          ? usage > 100
            ? <Text style={{ color: colors.danger, fontWeight: '700' }}>{usage.toFixed(0)}% — {(usage / 100).toFixed(1)}x el plan</Text>
            : `${usage.toFixed(0)}% del plan usado`
          : 'Sin plan para estos días'}
      </Text>

      <View style={[s.divider, { backgroundColor: colors.border }]} />

      <View style={s.row}>
        <View style={s.metric}>
          <Text style={[s.metricLabel, { color: colors.textMuted }]}>Planeado</Text>
          <Text style={[s.metricValue, { color: colors.textPrimary }]}>{formatCurrency(totalPlaneado)}</Text>
        </View>
        <View style={s.metric}>
          <Text style={[s.metricLabel, { color: colors.textMuted }]}>Real</Text>
          <Text style={[s.metricValue, { color: colors.textPrimary }]}>{formatCurrency(totalReal)}</Text>
        </View>
        <View style={s.metric}>
          <Text style={[s.metricLabel, { color: colors.textMuted }]}>Días</Text>
          <Text style={[s.metricValue, { color: colors.textPrimary }]}>{dayCount}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    ...typography.caption,
    letterSpacing: 2,
    fontWeight: '700',
  },
  main: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  sublabel: {
    ...typography.caption,
  },
  barTrack: {
    height: 8,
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
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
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
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
  },
});
