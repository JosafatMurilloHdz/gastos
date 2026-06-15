import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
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
  const gastadoDelta = prevGastado !== undefined ? formatDelta(gastado, prevGastado) : null;
  const depositadoDelta = prevDepositado !== undefined ? formatDelta(depositado, prevDepositado) : null;

  return (
    <View style={styles.card}>
      <Text style={styles.mainLabel}>GASTADO</Text>
      <Text style={styles.mainAmount}>{formatCurrency(gastado)}</Text>

      {gastadoDelta ? (
        <View style={[styles.deltaBadge, gastadoDelta.positive ? styles.deltaGood : styles.deltaBad]}>
          <Text style={styles.deltaText}>
            {gastadoDelta.positive ? '▼' : '▲'} {gastadoDelta.text} vs período anterior
          </Text>
        </View>
      ) : null}

      <View style={styles.divider} />

      <View style={styles.row}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Depósitos</Text>
          <Text style={styles.metricValueDeposit}>{formatCurrency(depositado)}</Text>
          {depositadoDelta ? (
            <Text
              style={[
                styles.metricDelta,
                { color: depositadoDelta.positive ? colors.danger : colors.accent },
              ]}
            >
              {depositadoDelta.positive ? '▼' : '▲'} {depositadoDelta.text}
            </Text>
          ) : null}
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Neto</Text>
          <Text
            style={[
              styles.metricValue,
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

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  mainLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    letterSpacing: 2,
  },
  mainAmount: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  deltaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  deltaGood: {
    backgroundColor: '#1E3A2A',
  },
  deltaBad: {
    backgroundColor: '#3A1F1F',
  },
  deltaText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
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
    fontSize: 20,
    fontWeight: '700',
  },
  metricValueDeposit: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.accent,
  },
  metricDelta: {
    ...typography.caption,
    fontWeight: '600',
    marginTop: 2,
  },
});
