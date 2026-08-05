import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DonutChart, type DonutChartData } from './DonutChart';
import { useTheme, radii, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';

interface CategoryBreakdownProps {
  data: DonutChartData[];
  title?: string;
}

export function CategoryBreakdown({ data, title = 'Gastos por Categoría' }: CategoryBreakdownProps) {
  const { colors } = useTheme();

  if (data.length === 0) return null;

  return (
    <View style={[s.card, { backgroundColor: colors.surface }]}>
      <Text style={[s.title, { color: colors.textSecondary }]}>{title}</Text>
      
      <View style={s.content}>
        <View style={s.chartContainer}>
          <DonutChart data={data} size={160} strokeWidth={24} totalLabel="Gastado" />
        </View>

        <View style={s.legend}>
          {data.map((item, index) => (
            <View key={`${item.label}-${index}`} style={s.legendItem}>
              <View style={[s.dot, { backgroundColor: item.color }]} />
              <View style={s.legendTextContainer}>
                <Text style={[s.legendLabel, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.label}
                </Text>
                <Text style={[s.legendValue, { color: colors.textSecondary }]}>
                  {formatCurrency(item.value)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chartContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  legend: {
    flex: 1,
    gap: spacing.sm,
    paddingLeft: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  legendTextContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLabel: {
    ...typography.caption,
    flex: 1,
  },
  legendValue: {
    ...typography.caption,
    fontWeight: '600',
  },
});
