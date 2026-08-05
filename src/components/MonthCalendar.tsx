import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { formatDateLong, getTodayISO, type MonthCell } from '../utils/date';
import { hexToRgb } from '../utils/color';
import { formatCurrency } from '../utils/currency';

const MONTH_LABELS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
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

function MonthCalendarImpl({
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
  const { colors } = useTheme();
  // PERF-002: `today` ahora se memoiza. Antes se llamaba a
  // `getTodayISO()` en cada render. Con la memoización, solo se
  // computa una vez por mount del componente.
  const today = useMemo(() => getTodayISO(), []);

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={s.header}>
        <Pressable
          onPress={onPrevMonth}
          hitSlop={10}
          style={({ pressed }) => [s.arrow, { backgroundColor: colors.surfaceAlt }, pressed && s.pressed]}
        >
          <Text style={[s.arrowText, { color: colors.accent }]}>‹</Text>
        </Pressable>
        <Text style={[s.monthLabel, { color: colors.textPrimary }]}>
          {MONTH_LABELS[month]} {year}
        </Text>
        <Pressable
          onPress={onNextMonth}
          hitSlop={10}
          style={({ pressed }) => [s.arrow, { backgroundColor: colors.surfaceAlt }, pressed && s.pressed]}
        >
          <Text style={[s.arrowText, { color: colors.accent }]}>›</Text>
        </Pressable>
      </View>

      <View style={s.weekRow}>
        {WEEK_LABELS.map((d, i) => (
          <Text key={i} style={[s.weekDay, { color: colors.textMuted }]}>
            {d}
          </Text>
        ))}
      </View>

      <View style={s.gridWrap}>
        {grid.map((cell, i) => {
          if (!cell.dateISO) {
            return <View key={`empty-${i}`} style={s.cellEmpty} />;
          }
          const total = dailyTotals.get(cell.dateISO) ?? 0;
          // UX2-012: escala de intensidad. Antes era lineal
          // (`total / maxTotal`) con floor 0.18 → un gasto de $1
          // y uno de $1,800 se veían con la misma intensidad
          // cuando había un pico alto en el mes. Ahora usamos
          // raíz cuadrada (`Math.sqrt`) que comprime el extremo
          // alto y realza los valores bajos: con max=$1,800,
          // $1 da 0.024 → floor 0.18, $900 da 0.71, $1,800 da 1.0.
          // La leyenda "Menos ... Más" ahora representa la
          // distribución real, no una amplificación del extremo
          // inferior. La diferencia visual entre $1 y $1,800 es
          // clara, y la diferencia entre $900 y $1,800 también.
          const intensity =
            maxTotal > 0 && total > 0
              ? Math.max(0.18, Math.sqrt(total / maxTotal))
              : 0;
          const isToday = cell.dateISO === today;
          const isSelected = cell.dateISO === selectedDateISO;
          // AC-001: label accesible para TalkBack/VoiceOver. Sin
          // esto, un usuario con screen reader solo escuchaba el
          // número del día (ej. "5") sin contexto. El label
          // incluye: fecha larga, gasto total del día, indicador
          // de "hoy" y "seleccionado". Las celdas vacías (no son
          // botones) se anuncian como "sin gastos".
          const totalLabel =
            total > 0 ? `, gastado ${formatCurrency(total)}` : ', sin gastos';
          const todayLabel = isToday ? ', hoy' : '';
          const selectedLabel = isSelected ? ', seleccionado' : '';
          const a11yLabel = `${formatDateLong(cell.dateISO!)}${totalLabel}${todayLabel}${selectedLabel}`;
          return (
            <Pressable
              key={cell.dateISO}
              onPress={() => onSelectDay(cell.dateISO!)}
              accessibilityRole="button"
              accessibilityLabel={a11yLabel}
              accessibilityHint={
                isSelected ? undefined : 'Toca para seleccionar este día'
              }
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                s.cell,
                total > 0 && {
                  backgroundColor: `rgba(${hexToRgb(colors.accent)}, ${intensity})`,
                },
                isToday && { borderWidth: 1.5, borderColor: colors.accent },
                isSelected && { borderWidth: 2, borderColor: colors.textPrimary },
                pressed && s.pressed,
              ]}
            >
              <Text
                style={[
                  s.dayText,
                  { color: colors.textPrimary },
                  total > 0 && { color: colors.chipActiveText },
                  isToday && { color: colors.accent },
                ]}
              >
                {cell.date!.getDate()}
              </Text>
              {total > 0 ? (
                <Text style={[s.amountText, { color: colors.chipActiveText }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {total >= 10000 ? `$${(total / 1000).toFixed(1)}k` : `$${Math.round(total)}`}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <View style={s.legend}>
        <Text style={[s.legendLabel, { color: colors.textMuted }]}>Menos</Text>
        <View style={s.legendBar}>
          <View style={[s.legendSegment, { backgroundColor: colors.accent + '33' }]} />
          <View style={[s.legendSegment, { backgroundColor: colors.accent + '66' }]} />
          <View style={[s.legendSegment, { backgroundColor: colors.accent + '99' }]} />
          <View style={[s.legendSegment, { backgroundColor: colors.accent + 'D9' }]} />
        </View>
        <Text style={[s.legendLabel, { color: colors.textMuted }]}>Más gasto</Text>
      </View>
    </View>
  );
}

// PERF-002: el componente se re-renderiza cada vez que el padre
// (HistoryScreen) cambia estado (focus, period, range, etc.).
// React.memo evita el re-render si las props no cambiaron
// (comparación shallow). Reduce trabajo de 42 celdas inline.
export const MonthCalendar = React.memo(MonthCalendarImpl);

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
  },
  arrow: {
    // AC-002: 44x44 (Apple HIG / Material Design mínimo). Antes
    // 32x32 → celdas del calendario eran más pequeñas que el resto
    // de los touch targets de la app.
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
  },
  pressed: { opacity: 0.7 },
  monthLabel: {
    ...typography.body,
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
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '700',
    paddingVertical: 2,
  },
  gridWrap: {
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
  dayText: {
    ...typography.caption,
    fontWeight: '600',
  },
  amountText: {
    fontSize: 10,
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
