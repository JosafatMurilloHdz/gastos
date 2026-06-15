import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { PeriodSelector } from '../../components/PeriodSelector';
import { DateNavigator } from '../../components/DateNavigator';
import { SummaryCard } from '../../components/SummaryCard';
import { BarChart } from '../../components/BarChart';
import { TopConcepts } from '../../components/TopConcepts';
import { MonthCalendar } from '../../components/MonthCalendar';
import { MovementItem } from './components/MovementItem';
import { DaySummary } from './components/DaySummary';
import { useMovementsByRange } from '../../hooks/useMovementsByRange';
import { useMonthCalendar } from '../../hooks/useMonthCalendar';
import { HistoryService, type RangeSummary } from '../../services/HistoryService';
import { colors, radii, spacing, typography } from '../../theme';
import {
  Period,
  getDayShortLabels,
  getMonthShortLabels,
  getRangeForPeriod,
  getPreviousRange,
  getTodayISO,
  isDateInRange,
  isToday,
  formatPeriodLabel,
  addDaysISO,
  addMonthsISO,
  addYearsISO,
  parseISO,
  toDateISO,
} from '../../utils/date';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Historial'>;

const HISTORY_PERIODS: ReadonlyArray<{ key: Period; label: string }> = [
  { key: 'day', label: 'Día' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mes' },
  { key: 'year', label: 'Año' },
];

export function HistoryScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const [period, setPeriod] = useState<Period>('day');
  const [refDate, setRefDate] = useState<string>(getTodayISO());
  const [prevSummary, setPrevSummary] = useState<RangeSummary | null>(null);

  const range = useMemo(
    () => getRangeForPeriod(period, refDate),
    [period, refDate],
  );
  const prevRange = useMemo(
    () => getPreviousRange(period, refDate),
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

  const { movements, isLoading } = useMovementsByRange(
    range.inicio,
    range.fin,
  );

  const calendarRefDate = refDate;
  const calendarYear = parseISO(calendarRefDate).getFullYear();
  const calendarMonth = parseISO(calendarRefDate).getMonth();
  const {
    grid: calendarGrid,
    dailyTotals: calendarDailyTotals,
    maxTotal: calendarMaxTotal,
  } = useMonthCalendar(calendarYear, calendarMonth);

  function handleCalendarPrev() {
    setRefDate((d) => addMonthsISO(d, -1));
  }
  function handleCalendarNext() {
    setRefDate((d) => addMonthsISO(d, 1));
  }
  function handleCalendarSelectDay(dateISO: string) {
    setRefDate(dateISO);
    setPeriod('day');
    setCalendarVisible(false);
  }

  const [calendarVisible, setCalendarVisible] = useState(false);

  const calendarToggle = (
    <Pressable
      onPress={() => setCalendarVisible((v) => !v)}
      hitSlop={10}
      style={({ pressed }) => [
        styles.toggleButton,
        calendarVisible && styles.toggleButtonActive,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.toggleText,
          calendarVisible && styles.toggleTextActive,
        ]}
      >
        {calendarVisible ? '×' : '▦'}
      </Text>
    </Pressable>
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const prev = await HistoryService.getRangeSummary(
        prevRange.inicio,
        prevRange.fin,
      );
      if (!cancelled) setPrevSummary(prev);
    })();
    return () => {
      cancelled = true;
    };
  }, [prevRange.inicio, prevRange.fin]);

  const summary = useMemo<RangeSummary>(() => {
    let gastado = 0;
    let depositado = 0;
    for (const m of movements) {
      if (m.type === 'EXPENSE') gastado += m.monto;
      else if (m.type === 'DEPOSIT') depositado += m.monto;
    }
    return { gastado, depositado, neto: depositado - gastado };
  }, [movements]);

  const [topConceptsState, setTopConceptsState] = useState<
    Awaited<ReturnType<typeof HistoryService.getTopConceptsByRange>>
  >([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await HistoryService.getTopConceptsByRange(
        range.inicio,
        range.fin,
        5,
      );
      if (!cancelled) setTopConceptsState(list);
    })();
    return () => {
      cancelled = true;
    };
  }, [range.inicio, range.fin, movements]);

  const barChartData = useMemo(() => {
    if (period === 'day') return null;
    if (period === 'week') {
      const labels = getDayShortLabels();
      const data = [];
      for (let i = 0; i < 7; i++) {
        const dayISO = addDaysISO(range.inicio, i);
        const value = movements
          .filter((m) => m.type === 'EXPENSE' && m.fecha === dayISO)
          .reduce((s, m) => s + m.monto, 0);
        data.push({
          label: labels[parseISO(dayISO).getDay()] ?? '',
          value,
          highlighted: isToday(dayISO),
        });
      }
      return data;
    }
    if (period === 'month') {
      const data = [];
      for (let i = 0; i < 4; i++) {
        const weekStart = addDaysISO(range.inicio, i * 7);
        const weekEnd = addDaysISO(weekStart, 6);
        if (weekStart > range.fin) break;
        const value = movements
          .filter(
            (m) => m.type === 'EXPENSE' && m.fecha >= weekStart && m.fecha <= weekEnd,
          )
          .reduce((s, m) => s + m.monto, 0);
        const today = getTodayISO();
        data.push({
          label: `S${i + 1}`,
          value,
          highlighted: today >= weekStart && today <= weekEnd,
        });
      }
      return data;
    }
    if (period === 'year') {
      const labels = getMonthShortLabels();
      const year = parseISO(range.inicio).getFullYear();
      const data = [];
      for (let i = 0; i < 12; i++) {
        const monthStart = toDateISO(new Date(year, i, 1));
        const monthEnd = toDateISO(new Date(year, i + 1, 0));
        const value = movements
          .filter(
            (m) => m.type === 'EXPENSE' && m.fecha >= monthStart && m.fecha <= monthEnd,
          )
          .reduce((s, m) => s + m.monto, 0);
        const now = new Date();
        data.push({
          label: labels[i] ?? '',
          value,
          highlighted:
            year === now.getFullYear() && i === now.getMonth(),
        });
      }
      return data;
    }
    return null;
  }, [period, range, movements]);

  const grouped = useMemo(
    () => HistoryService.groupByDay(movements),
    [movements],
  );
  const summaries = useMemo(
    () => HistoryService.summarizeByDay(movements),
    [movements],
  );
  const days = useMemo(
    () => Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a)),
    [grouped],
  );

  function handlePrev() {
    if (period === 'day') setRefDate((d) => addDaysISO(d, -1));
    else if (period === 'week') setRefDate((d) => addDaysISO(d, -7));
    else if (period === 'month') setRefDate((d) => addMonthsISO(d, -1));
    else setRefDate((d) => addYearsISO(d, -1));
  }

  function handleNext() {
    if (period === 'day') setRefDate((d) => addDaysISO(d, 1));
    else if (period === 'week') setRefDate((d) => addDaysISO(d, 7));
    else if (period === 'month') setRefDate((d) => addMonthsISO(d, 1));
    else setRefDate((d) => addYearsISO(d, 1));
  }

  function handleToday() {
    setRefDate(getTodayISO());
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Historial"
        onBack={() => navigation.navigate('Inicio')}
        right={calendarToggle}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <PeriodSelector
          value={period}
          options={HISTORY_PERIODS}
          onChange={setPeriod}
        />
        <DateNavigator
          label={label}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          isCurrentPeriod={isCurrentPeriod}
        />

        <SummaryCard
          gastado={summary.gastado}
          depositado={summary.depositado}
          neto={summary.neto}
          prevGastado={prevSummary?.gastado}
          prevDepositado={prevSummary?.depositado}
        />

        {barChartData && barChartData.length > 0 ? (
          <BarChart
            data={barChartData}
            title={
              period === 'week'
                ? 'Gasto diario'
                : period === 'month'
                  ? 'Gasto por semana'
                  : 'Gasto por mes'
            }
          />
        ) : null}

        <TopConcepts items={topConceptsState} title="Top conceptos" />

        <View style={styles.divider}>
          <Text style={styles.dividerText}>
            {period === 'day'
              ? 'Movimientos del día'
              : period === 'year'
                ? 'Movimientos por mes'
                : 'Movimientos'}
          </Text>
        </View>

        {isLoading ? (
          <Text style={styles.empty}>Cargando…</Text>
        ) : days.length === 0 ? (
          <Text style={styles.empty}>
            Sin movimientos en este período.
          </Text>
        ) : (
          days.map((day) => {
            const dayMovs = grouped.get(day) ?? [];
            const summaryDay = summaries.get(day);
            return (
              <View key={day} style={styles.dayBlock}>
                <DaySummary fecha={day} summary={summaryDay} />
                {dayMovs.map((m) => (
                  <MovementItem
                    key={`${m.type}-${m.id}`}
                    movement={m}
                  />
                ))}
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCalendarVisible(false)}
        >
          <Pressable
            style={styles.modalCalendarWrapper}
            onPress={(e) => e.stopPropagation()}
          >
            <MonthCalendar
              year={calendarYear}
              month={calendarMonth}
              grid={calendarGrid}
              dailyTotals={calendarDailyTotals}
              maxTotal={calendarMaxTotal}
              selectedDateISO={period === 'day' ? refDate : null}
              onPrevMonth={handleCalendarPrev}
              onNextMonth={handleCalendarNext}
              onSelectDay={handleCalendarSelectDay}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  divider: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  dayBlock: {
    gap: spacing.sm,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  toggleButton: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: colors.accent,
  },
  toggleText: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  toggleTextActive: {
    color: colors.chipActiveText,
  },
  pressed: { opacity: 0.7 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-start',
    paddingTop: 90,
    paddingHorizontal: spacing.lg,
  },
  modalCalendarWrapper: {
    // The MonthCalendar has its own card styling
  },
});
