import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import { getTodayISO, type MonthCell } from '../utils/date';

const MONTH_LABELS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

const WEEK_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;

export interface MonthCalendarProps {
  year: number;
  month: number;
  grid: MonthCell[];
  dailyTotals: Map<string, number>;
  maxTotal: number;
  selectedDateISO: string | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (dateISO: string) => void;
}

export function MonthCalendar({
  year,
  month,
  grid,
  dailyTotals,
  maxTotal,
  selectedDateISO,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
}: MonthCalendarProps): React.JSX.Element {
  const today = getTodayISO();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          onPress={onPrevMonth}
          hitSlop={10}
          style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
        >
          <Text style={styles.arrowText}>‹</Text>
        </Pressable>
        <Text style={styles.monthLabel}>
          {MONTH_LABELS[month]} {year}
        </Text>
        <Pressable
          onPress={onNextMonth}
          hitSlop={10}
          style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
        >
          <Text style={styles.arrowText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEK_LABELS.map((d, i) => (
          <Text key={i} style={styles.weekDay}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {grid.map((cell, i) => {
          if (!cell.dateISO) {
            return <View key={i} style={styles.cellEmpty} />;
          }
          const total = dailyTotals.get(cell.dateISO) ?? 0;
          const intensity =
            maxTotal > 0 && total > 0
              ? Math.max(0.18, total / maxTotal)
              : 0;
          const isToday = cell.dateISO === today;
          const isSelected = cell.dateISO === selectedDateISO;
          return (
            <Pressable
              key={cell.dateISO}
              onPress={() => onSelectDay(cell.dateISO!)}
              style={({ pressed }) => [
                styles.cell,
                total > 0 && {
                  backgroundColor: `rgba(74, 222, 128, ${intensity})`,
                },
                isToday && styles.cellToday,
                isSelected && styles.cellSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  total > 0 && styles.dayTextOnGreen,
                  isToday && styles.dayTextToday,
                ]}
              >
                {cell.date!.getDate()}
              </Text>
              {total > 0 ? (
                <Text style={styles.amountText} numberOfLines={1}>
                  ${Math.round(total)}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.legend}>
        <Text style={styles.legendLabel}>Menos</Text>
        <View style={styles.legendBar}>
          <View
            style={[styles.legendSegment, { backgroundColor: 'rgba(74, 222, 128, 0.2)' }]}
          />
          <View
            style={[styles.legendSegment, { backgroundColor: 'rgba(74, 222, 128, 0.4)' }]}
          />
          <View
            style={[styles.legendSegment, { backgroundColor: 'rgba(74, 222, 128, 0.6)' }]}
          />
          <View
            style={[styles.legendSegment, { backgroundColor: 'rgba(74, 222, 128, 0.85)' }]}
          />
        </View>
        <Text style={styles.legendLabel}>Más gasto</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
  },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  arrowText: {
    color: colors.accent,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
  },
  pressed: { opacity: 0.7 },
  monthLabel: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekDay: {
    flex: 1,
    textAlign: 'center',
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '700',
    paddingVertical: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    borderRadius: radii.sm,
  },
  cellEmpty: {
    width: '14.2857%',
    aspectRatio: 1,
  },
  cellToday: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  cellSelected: {
    borderWidth: 2,
    borderColor: colors.textPrimary,
  },
  dayText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  dayTextOnGreen: {
    color: colors.chipActiveText,
  },
  dayTextToday: {
    color: colors.accent,
  },
  amountText: {
    fontSize: 8,
    color: colors.chipActiveText,
    fontWeight: '700',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  legendLabel: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 10,
  },
  legendBar: {
    flex: 1,
    flexDirection: 'row',
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  legendSegment: {
    flex: 1,
    height: '100%',
  },
});
