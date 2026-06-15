import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import { formatCurrency } from '../../../utils/currency';
import { formatDateLong, isToday } from '../../../utils/date';
import type { PlannedVsActualDay, PlannedVsActualItem } from '../../../types/models';

const STATUS_ICON: Record<PlannedVsActualItem['status'], { glyph: string; color: string }> = {
  'matched-ok': { glyph: '✓', color: colors.accent },
  'matched-over': { glyph: '⚠', color: colors.warning },
  'planned-only': { glyph: '○', color: colors.textMuted },
  'actual-only': { glyph: '?', color: colors.warning },
};

export interface DayComparisonCardProps {
  day: PlannedVsActualDay;
}

export function DayComparisonCard({ day }: DayComparisonCardProps): React.JSX.Element {
  const dateLabel = isToday(day.fecha) ? `Hoy · ${formatDateLong(day.fecha)}` : formatDateLong(day.fecha);
  const isEmpty = day.items.length === 0;
  const deltaColor =
    day.totalDelta > 0
      ? colors.danger
      : day.totalDelta < 0
        ? colors.accent
        : colors.textPrimary;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.date}>{dateLabel}</Text>
        <Text style={[styles.delta, { color: deltaColor }]}>
          {day.totalDelta >= 0 ? '+' : ''}
          {formatCurrency(day.totalDelta)}
        </Text>
      </View>

      {isEmpty ? (
        <Text style={styles.empty}>Sin plan ni gastos para este día.</Text>
      ) : (
        <View style={styles.itemsList}>
          {day.items.map((item, i) => {
            const meta = STATUS_ICON[item.status];
            return (
              <View key={`${item.concepto}-${i}`} style={styles.itemRow}>
                <View style={[styles.iconWrap, { backgroundColor: meta.color + '22' }]}>
                  <Text style={[styles.iconText, { color: meta.color }]}>
                    {meta.glyph}
                  </Text>
                </View>
                <Text style={styles.concepto} numberOfLines={1}>
                  {item.concepto}
                </Text>
                <View style={styles.numbersCol}>
                  <Text style={styles.numbersLine}>
                    {item.planeado > 0 ? formatCurrency(item.planeado) : '—'}
                    <Text style={styles.slash}>  /  </Text>
                    {item.real > 0 ? formatCurrency(item.real) : '—'}
                  </Text>
                  {item.status === 'matched-over' ? (
                    <Text style={styles.overTag}>
                      +{formatCurrency(item.delta)}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.subtotalRow}>
        <Text style={styles.subtotalLabel}>Total del día</Text>
        <View style={styles.subtotalNumbers}>
          <Text style={styles.subtotalText}>
            {formatCurrency(day.totalPlaneado)}
            <Text style={styles.slash}>  /  </Text>
            {formatCurrency(day.totalReal)}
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
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  date: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  delta: {
    fontSize: 18,
    fontWeight: '800',
  },
  empty: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  itemsList: {
    gap: spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 16,
    fontWeight: '700',
  },
  concepto: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    textTransform: 'capitalize',
  },
  numbersCol: {
    alignItems: 'flex-end',
  },
  numbersLine: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  overTag: {
    ...typography.caption,
    color: colors.warning,
    fontSize: 11,
    fontWeight: '700',
  },
  slash: {
    color: colors.textMuted,
  },
  subtotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  subtotalLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtotalNumbers: {
    flexDirection: 'row',
  },
  subtotalText: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
  },
});
