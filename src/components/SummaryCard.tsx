import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';

export interface SummaryCardProps {
  gastado: number;
  depositado: number;
  neto: number;
  prevGastado?: number;
  prevDepositado?: number;
}

function formatDelta(current: number, previous: number): { text: string; positive: boolean } | null {
  if (previous === 0) return null;
  const delta = ((current - previous) / previous) * 100;
  const sign = delta >= 0 ? '+' : '';
  return { text: `${sign}${delta.toFixed(0)}%`, positive: delta <= 0 };
}

export function SummaryCard({
  gastado,
  depositado,
  neto,
  prevGastado,
  prevDepositado,
}: SummaryCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const gastadoDelta = prevGastado !== undefined ? formatDelta(gastado, prevGastado) : null;
  const depositadoDelta = prevDepositado !== undefined ? formatDelta(depositado, prevDepositado) : null;

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[s.mainLabel, { color: colors.textSecondary }]}>GASTADO</Text>
      <Text style={[s.mainAmount, { color: colors.textPrimary }]}>{formatCurrency(gastado)}</Text>

      {gastadoDelta ? (
        <View style={[s.deltaBadge, gastadoDelta.positive ? { backgroundColor: colors.accentMuted } : { backgroundColor: colors.dangerMuted }]}>
          <Text style={[s.deltaText, { color: gastadoDelta.positive ? colors.accent : colors.danger }]}>
            {gastadoDelta.positive ? '▼' : '▲'} {gastadoDelta.text} vs período anterior
          </Text>
        </View>
      ) : null}

      <View style={[s.divider, { backgroundColor: colors.border }]} />

      <View style={s.row}>
        <View style={s.metric}>
          <Text style={[s.metricLabel, { color: colors.textMuted }]}>Depósitos</Text>
          <Text style={[s.metricValueDeposit, { color: colors.accent }]}>{formatCurrency(depositado)}</Text>
          {depositadoDelta ? (
            <Text
              style={[
                s.metricDelta,
                { color: depositadoDelta.positive ? colors.danger : colors.accent },
              ]}
            >
              {depositadoDelta.positive ? '▼' : '▲'} {depositadoDelta.text}
            </Text>
          ) : null}
        </View>
        <View style={s.metric}>
          <Text style={[s.metricLabel, { color: colors.textMuted }]}>Neto</Text>
          <Text
            style={[
              s.metricValue,
              { color: neto >= 0 ? colors.accent : colors.danger },
            ]}
          >
            {neto >= 0 ? '+' : ''}{formatCurrency(neto)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  mainLabel: {
    ...typography.caption,
    letterSpacing: 2,
    fontWeight: '700',
  },
  mainAmount: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
  },
  deltaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  deltaText: {
    ...typography.caption,
    fontWeight: '700',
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
    fontSize: 20,
    fontWeight: '700',
  },
  metricValueDeposit: {
    fontSize: 20,
    fontWeight: '700',
  },
  metricDelta: {
    ...typography.caption,
    fontWeight: '600',
    marginTop: 2,
  },
});
