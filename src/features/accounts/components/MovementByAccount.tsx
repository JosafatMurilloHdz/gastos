import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useTheme, spacing, typography } from '../../../theme';
import { MovementItem } from '../../history/components/MovementItem';
import { DaySummary } from '../../history/components/DaySummary';
import { HistoryService } from '../../../services/HistoryService';
import type { Movement as MovementType } from '../../../types/models';

interface MovementByAccountProps {
  movements: MovementType[];
  isLoading: boolean;
  onEditExpense: (expense: any) => void;
}

export function MovementByAccount({ movements, isLoading, onEditExpense }: MovementByAccountProps): React.JSX.Element {
  const { colors } = useTheme();

  const grouped = useMemo(() => HistoryService.groupByDay(movements), [movements]);
  const summaries = useMemo(() => HistoryService.summarizeByDay(movements), [movements]);
  const days = useMemo(() => Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a)), [grouped]);

  return (
    <FlatList
      contentContainerStyle={s.scroll}
      data={days}
      keyExtractor={(day) => day}
      ListEmptyComponent={
        isLoading ? (
          <Text style={[s.empty, { color: colors.textSecondary }]}>Cargando…</Text>
        ) : (
          <Text style={[s.empty, { color: colors.textSecondary }]}>Sin movimientos en este período.</Text>
        )
      }
      renderItem={({ item: day }) => {
        const dayMovs = grouped.get(day) ?? [];
        const summaryDay = summaries.get(day);
        return (
          <View style={s.dayBlock}>
            <DaySummary fecha={day} summary={summaryDay} />
            {dayMovs.map((m) => (
              <MovementItem
                key={`${m.type}-${m.id}`}
                movement={m}
                onPress={m.type === 'EXPENSE' ? () => onEditExpense(m) : undefined}
              />
            ))}
          </View>
        );
      }}
    />
  );
}

const s = StyleSheet.create({
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  dayBlock: {
    gap: spacing.sm,
  },
  empty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});
