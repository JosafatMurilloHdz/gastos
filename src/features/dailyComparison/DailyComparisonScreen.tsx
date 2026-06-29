import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { PeriodSelector } from '../../components/PeriodSelector';
import { DateNavigator } from '../../components/DateNavigator';
import { PlanSummaryCard } from '../../components/PlanSummaryCard';
import { usePlannedVsActual } from '../../hooks/usePlannedVsActual';
import {
  Period,
  getRangeForPeriod,
  formatPeriodLabel,
  isDateInRange,
  getTodayISO,
  addDaysISO,
  addMonthsISO,
  addYearsISO,
  type DateRange,
} from '../../utils/date';
import { useTheme, radii, spacing, typography } from '../../theme';
import type { RootTabParamList } from '../../navigation/types';
import { DayComparisonCard } from '../../components/DayComparisonCard';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Comparativa'>;

const COMPARISON_PERIODS: ReadonlyArray<{ key: Period; label: string }> = [
  { key: 'day', label: 'Día' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mes' },
];

function navigateComparisonPeriod(
  period: Period,
  refDateISO: string,
  direction: 1 | -1,
): string {
  switch (period) {
    case 'day':
      return addDaysISO(refDateISO, direction);
    case 'week':
      return addDaysISO(refDateISO, direction * 7);
    case 'month':
      return addMonthsISO(refDateISO, direction);
    case 'year':
      return addYearsISO(refDateISO, direction);
  }
}

export function DailyComparisonScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const [period, setPeriod] = useState<Period>('week');
  const [refDate, setRefDate] = useState<string>(getTodayISO());

  const range = useMemo<DateRange>(
    () => getRangeForPeriod(period, refDate),
    [period, refDate],
  );
  const label = useMemo(
    () => formatPeriodLabel(period, refDate),
    [period, refDate],
  );
  const isCurrentPeriod = useMemo(
    () => isDateInRange(getTodayISO(), range),
    [range],
  );

  const { data, isLoading } = usePlannedVsActual(range.inicio, range.fin);

  function handlePrev() {
    setRefDate((d) => navigateComparisonPeriod(period, d, -1));
  }
  function handleNext() {
    setRefDate((d) => navigateComparisonPeriod(period, d, 1));
  }
  function handleToday() {
    setRefDate(getTodayISO());
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Comparativa"
        onBack={() => navigation.navigate('Inicio')}
      />
      <FlatList
        contentContainerStyle={s.scroll}
        data={data?.days ?? []}
        keyExtractor={(item) => item.fecha}
        initialNumToRender={8}
        windowSize={5}
        ListHeaderComponent={
          <>
            <PeriodSelector
              value={period}
              options={COMPARISON_PERIODS}
              onChange={setPeriod}
            />
            <DateNavigator
              label={label}
              onPrev={handlePrev}
              onNext={handleNext}
              onToday={handleToday}
              isCurrentPeriod={isCurrentPeriod}
            />

            {data ? (
              <PlanSummaryCard
                totalPlaneado={data.totalPlaneado}
                totalReal={data.totalReal}
                totalDelta={data.totalDelta}
                dayCount={data.days.length}
              />
            ) : null}

            {isLoading ? (
              <Text style={[s.empty, { color: colors.textSecondary }]}>Cargando…</Text>
            ) : !data || data.days.length === 0 ? (
              <Text style={[s.empty, { color: colors.textSecondary }]}>
                No hay datos en este período.
              </Text>
            ) : null}

            {data && (data.totalPlaneado === 0 && data.totalReal === 0) ? (
              <View style={[s.hint, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[s.hintText, { color: colors.textPrimary }]}>
                  Aún no tienes planes ni gastos registrados en este período.
                </Text>
                <Text style={[s.hintSubtext, { color: colors.textMuted }]}>
                  Crea planes recurrentes en la pestaña «Plan» para que la
                  comparativa tenga datos.
                </Text>
                <Pressable
                  onPress={() => navigation.navigate('Plan')}
                  accessibilityRole="button"
                  accessibilityLabel="Ir a la pestaña de Plan"
                  style={({ pressed }) => [
                    s.hintButton,
                    { backgroundColor: colors.accent },
                    pressed && s.pressed,
                  ]}
                >
                  <Text style={[s.hintButtonText, { color: colors.chipActiveText }]}>
                    Ir a Plan
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </>
        }
        renderItem={({ item }) => <DayComparisonCard day={item} />}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  empty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  hint: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  hintText: {
    ...typography.body,
    fontWeight: '700',
  },
  hintSubtext: {
    ...typography.caption,
  },
  hintButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  hintButtonText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
});
