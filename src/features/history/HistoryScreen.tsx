import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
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
import { CategoryBreakdown } from '../../components/CategoryBreakdown';
import { MonthCalendar } from '../../components/MonthCalendar';
import { DatePickerSheet } from '../../components/DatePickerSheet';
import { EditExpenseSheet } from '../../components/EditExpenseSheet';
import { EditDepositSheet } from '../../components/EditDepositSheet';
import { EditTransferSheet } from '../../components/EditTransferSheet';
import { SearchBar } from './components/SearchBar';
import { FilterChips, type FilterType } from './components/FilterChips';
import { MovementItem } from './components/MovementItem';
import { DaySummary } from './components/DaySummary';
import { useMovementsByRange } from '../../hooks/useMovementsByRange';
import { useExpensesByCategory } from '../../hooks/useExpensesByCategory';
import { HistoryService, type RangeSummary } from '../../services/HistoryService';
import { useTheme, radii, spacing, typography } from '../../theme';
import {
  Period,
  getDayShortLabels,
  getMonthShortLabels,
  getStartOfWeekISO,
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
import type { RealExpense, Deposit, Transfer, Movement } from '../../types/models';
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
  const { colors } = useTheme();
  const [period, setPeriod] = useState<Period>('day');
  const [refDate, setRefDate] = useState<string>(getTodayISO());
  const [calendarVisible, setCalendarVisible] = useState(false);
  // UX1-3: gasto actualmente abierto para edición (tap en `MovementItem`).
  const [editingExpense, setEditingExpense] = useState<RealExpense | null>(null);
  const [editingDeposit, setEditingDeposit] = useState<Deposit | null>(null);
  const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('ALL');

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

  // NEC-017: usamos `useMovementsByRange` para el rango actual Y
  // para el rango previo (en vez de un `useState` + `useEffect` que
  // llama a `HistoryService.getRangeSummary`). El mismo hook
  // garantiza suscripción a DataSync y al focus, así que
  // `prevSummary` se actualiza automáticamente cuando el usuario
  // registra un gasto en otra tab. Ventaja extra: el código de
  // derivación (gastado/depositado) se unifica con `summary`.
  const { movements, isLoading: movementsLoading } = useMovementsByRange(
    range.inicio,
    range.fin,
  );
  
  const { data: categoryData, isLoading: categoryLoading } = useExpensesByCategory(
    range.inicio,
    range.fin,
  );

  const isLoading = movementsLoading || categoryLoading;
  const { movements: prevMovements } = useMovementsByRange(
    prevRange.inicio,
    prevRange.fin,
  );

  const calendarRefDate = refDate;
  // MEJ-021: el state interno del date picker (year/month/grid/
  // handlers de prev/next) ahora vive dentro de `DatePickerSheet`.
  // Para el heatmap del mes del `refDate` actual, calculamos
  // `dailyTotals` + `maxTotal` desde `movements` (ya cargados).
  // Esto preserva la optimización de NEC-9 (no query extra) sin
  // necesitar el hook `useMonthCalendar` con su state duplicado.
  const calendarHeatmap = useMemo(() => {
    const d = parseISO(calendarRefDate);
    const year = d.getFullYear();
    const month = d.getMonth();
    const monthStart = toDateISO(new Date(year, month, 1));
    const monthEnd = toDateISO(new Date(year, month + 1, 0));
    const dailyTotals = new Map<string, number>();
    let maxTotal = 0;
    for (const m of movements) {
      if (m.type !== 'EXPENSE') continue;
      if (m.fecha < monthStart || m.fecha > monthEnd) continue;
      dailyTotals.set(m.fecha, (dailyTotals.get(m.fecha) ?? 0) + m.monto);
      if ((dailyTotals.get(m.fecha) ?? 0) > maxTotal) {
        maxTotal = dailyTotals.get(m.fecha)!;
      }
    }
    return { dailyTotals, maxTotal };
  }, [calendarRefDate, movements]);

  function handleCalendarSelectDay(dateISO: string) {
    setRefDate(dateISO);
    setPeriod('day');
    setCalendarVisible(false);
  }

  function handleEditExpense(expense: RealExpense) {
    setEditingExpense(expense);
  }

  function handleEditMovement(m: Movement) {
    if (m.type === 'EXPENSE') setEditingExpense(m);
    else if (m.type === 'DEPOSIT') setEditingDeposit(m);
    else if (m.type === 'TRANSFER') setEditingTransfer(m);
  }

  const calendarToggle = (
    <Pressable
      onPress={() => setCalendarVisible((v) => !v)}
      hitSlop={10}
      style={({ pressed }) => [
        s.toggleButton,
        { backgroundColor: calendarVisible ? colors.accent : colors.surfaceAlt },
        calendarVisible && s.toggleButtonActive,
        pressed && s.pressed,
      ]}
    >
      <Text
        style={[
          s.toggleText,
          { color: calendarVisible ? colors.chipActiveText : colors.accent },
        ]}
      >
        {calendarVisible ? '×' : '▦'}
      </Text>
    </Pressable>
  );

  const summary = useMemo<RangeSummary>(() => {
    let gastado = 0;
    let depositado = 0;
    for (const m of movements) {
      if (m.type === 'EXPENSE') gastado += m.monto;
      else if (m.type === 'DEPOSIT') depositado += m.monto;
    }
    return { gastado, depositado, neto: depositado - gastado };
  }, [movements]);

  // NEC-017: derivar `prevSummary` desde `prevMovements` con
  // `useMemo`, en vez de `useState` + `useEffect` que llamaba a
  // `HistoryService.getRangeSummary`. Reactividad automática via
  // DataSync (el `useMovementsByRange` del rango previo se
  // suscribe igual que el del rango actual).
  const prevSummary = useMemo<RangeSummary | null>(() => {
    if (prevMovements.length === 0 && !prevRange) {
      return null;
    }
    let gastado = 0;
    let depositado = 0;
    for (const m of prevMovements) {
      if (m.type === 'EXPENSE') gastado += m.monto;
      else if (m.type === 'DEPOSIT') depositado += m.monto;
    }
    return { gastado, depositado, neto: depositado - gastado };
  }, [prevMovements]);

  // NEC-017: derivar `topConcepts` desde `movements` con
  // `useMemo`, en vez de `useState` + `useEffect` que llamaba a
  // `HistoryService.getTopConceptsByRange`. Reactividad
  // automática via DataSync. La query extra de
  // `getTopConceptsByRange` se elimina; el cálculo O(n) es
  // insignificante comparado con el query SQL que se ahorra.
  const topConcepts = useMemo<
    Array<{ nombre: string; monto: number; count: number }>
  >(() => {
    const map = new Map<string, { monto: number; count: number }>();
    for (const m of movements) {
      if (m.type !== 'EXPENSE') continue;
      const key = m.concepto;
      const current = map.get(key) ?? { monto: 0, count: 0 };
      current.monto += m.monto;
      current.count += 1;
      map.set(key, current);
    }
    return Array.from(map, ([nombre, v]) => ({ nombre, monto: v.monto, count: v.count }))
      .sort((a, b) => b.monto - a.monto)
      .slice(0, 5);
  }, [movements]);

  const barChartData = useMemo(() => {
    if (period === 'day') return null;
    if (period === 'week') {
      const labels = getDayShortLabels();
      const data = [];
      for (let i = 0; i < 7; i++) {
        const dayISO = addDaysISO(range.inicio, i);
        const value = movements
          .filter((m) => m.type === 'EXPENSE' && m.fecha === dayISO)
          .reduce((sum, m) => sum + m.monto, 0);
        data.push({
          label: labels[parseISO(dayISO).getDay()] ?? '',
          value,
          highlighted: isToday(dayISO),
        });
      }
      return data;
    }
    if (period === 'month') {
      // BUG-5: iterar por semanas reales (lunes a domingo) ancladas al
      // primer lunes de la semana que contiene el día 1 del mes. Antes
      // se usaban 4 bloques fijos de 7 días desde el día 1 → los días
      // 29-31 caían fuera cuando el mes tenía 30 o 31 días.
      //
      // El número de semanas ahora es variable (4-6) según dónde caigan
      // el día 1 y el último día del mes. La última semana puede tener
      // menos de 7 días (se capa a `range.fin` para no pullar gastos
      // del mes siguiente).
      const data = [];
      let cursor = getStartOfWeekISO(range.inicio);
      let weekIndex = 1;
      while (cursor <= range.fin) {
        const naturalWeekEnd = addDaysISO(cursor, 6);
        const weekEnd = naturalWeekEnd > range.fin ? range.fin : naturalWeekEnd;
        const value = movements
          .filter(
            (m) => m.type === 'EXPENSE' && m.fecha >= cursor && m.fecha <= weekEnd,
          )
          .reduce((sum, m) => sum + m.monto, 0);
        const today = getTodayISO();
        data.push({
          label: `S${weekIndex}`,
          value,
          highlighted: today >= cursor && today <= weekEnd,
        });
        cursor = addDaysISO(cursor, 7);
        weekIndex++;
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
          .reduce((sum, m) => sum + m.monto, 0);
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

  const filteredMovements = useMemo(() => {
    return movements.filter(m => {
      if (filterType !== 'ALL') {
         if (filterType === 'EXPENSE' && m.type !== 'EXPENSE') return false;
         if (filterType === 'DEPOSIT' && m.type !== 'DEPOSIT') return false;
         if (filterType === 'TRANSFER' && m.type !== 'TRANSFER') return false;
      }
      if (searchQuery.trim().length > 0) {
         const q = searchQuery.trim().toLowerCase();
         const matchC = m.concepto?.toLowerCase().includes(q);
         const matchA = m.monto.toString().includes(q);
         const matchN = 'notas' in m && m.notas ? m.notas.toLowerCase().includes(q) : false;
         if (!matchC && !matchA && !matchN) return false;
      }
      return true;
    });
  }, [movements, searchQuery, filterType]);

  const grouped = useMemo(
    () => HistoryService.groupByDay(filteredMovements),
    [filteredMovements],
  );
  const summaries = useMemo(
    () => HistoryService.summarizeByDay(filteredMovements),
    [filteredMovements],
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
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Historial"
        onBack={() => navigation.navigate('Inicio')}
        right={calendarToggle}
      />
      <FlatList
        contentContainerStyle={s.scroll}
        data={days}
        keyExtractor={(day) => day}
        initialNumToRender={12}
        windowSize={7}
        ListHeaderComponent={
          <React.Fragment>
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

            {categoryData && categoryData.length > 0 ? (
              <CategoryBreakdown data={categoryData} />
            ) : null}

            <TopConcepts items={topConcepts} title="Top conceptos" />

            <View style={[s.divider, { borderTopColor: colors.border }]}>
              <Text style={[s.dividerText, { color: colors.textSecondary }]}>
                {period === 'day'
                  ? 'Movimientos del día'
                  : period === 'year'
                    ? 'Movimientos por mes'
                    : 'Movimientos'}
              </Text>
            </View>

            <View style={s.filterSection}>
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <FilterChips selected={filterType} onChange={setFilterType} />
            </View>

            {isLoading ? (
              <Text style={[s.empty, { color: colors.textSecondary }]}>Cargando…</Text>
            ) : days.length === 0 ? (
              <Text style={[s.empty, { color: colors.textSecondary }]}>
                Sin movimientos en este período.
              </Text>
            ) : null}
          </React.Fragment>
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
                  onPress={() => handleEditMovement(m)}
                />
              ))}
            </View>
          );
        }}
      />

      <DatePickerSheet
        visible={calendarVisible}
        initialDate={calendarRefDate}
        selectedDate={period === 'day' ? refDate : ''}
        onClose={() => setCalendarVisible(false)}
        onSelectDate={handleCalendarSelectDay}
        showHeatmap
        dailyTotals={calendarHeatmap.dailyTotals}
        maxTotal={calendarHeatmap.maxTotal}
      />

      <EditExpenseSheet
        visible={editingExpense !== null}
        expense={editingExpense}
        onClose={() => setEditingExpense(null)}
        onSaved={() => setEditingExpense(null)}
        onDeleted={() => setEditingExpense(null)}
      />

      <EditDepositSheet
        visible={editingDeposit !== null}
        deposit={editingDeposit}
        onClose={() => setEditingDeposit(null)}
        onSaved={() => setEditingDeposit(null)}
        onDeleted={() => setEditingDeposit(null)}
      />

      <EditTransferSheet
        visible={editingTransfer !== null}
        transfer={editingTransfer}
        onClose={() => setEditingTransfer(null)}
        onSaved={() => setEditingTransfer(null)}
        onDeleted={() => setEditingTransfer(null)}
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
  divider: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dividerText: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  filterSection: {
    gap: spacing.md,
  },
  dayBlock: {
    gap: spacing.sm,
  },
  empty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  toggleButton: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {},
  toggleText: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  pressed: { opacity: 0.7 },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 90,
    paddingHorizontal: spacing.lg,
  },
  modalCalendarWrapper: {},
});
