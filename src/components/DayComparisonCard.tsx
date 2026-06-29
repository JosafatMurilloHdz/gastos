import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { classifyDelta, formatCurrency } from '../utils/currency';
import { formatDateLong, isToday } from '../utils/date';
import { ComparisonRow } from './ComparisonRow';
import type {
  PlannedVsActualDay,
  PlannedVsActualItem,
} from '../types/models';

const STATUS_ICON: Record<PlannedVsActualItem['status'], { glyph: string }> = {
  'matched-ok': { glyph: '✓' },
  'matched-over': { glyph: '⚠' },
  'planned-only': { glyph: '○' },
  'actual-only': { glyph: '?' },
};

const STATUS_COLOR_KEY: Record<
  PlannedVsActualItem['status'],
  'accent' | 'warning' | 'textMuted' | 'warning'
> = {
  'matched-ok': 'accent',
  'matched-over': 'warning',
  'planned-only': 'textMuted',
  'actual-only': 'warning',
};

export interface DayComparisonCardProps {
  day: PlannedVsActualDay;
  /**
   * Variante visual. `icons` (default) muestra el status de cada item
   * con glifos ✓ / ⚠ / ○ / ?. `bars` muestra barras horizontales
   * planeado/real superpuestas (estilo gráfica de progreso).
   */
  variant?: 'icons' | 'bars';
}

/**
 * MEJ-022: tarjeta de un día consolidada. Reemplaza las 2
 * implementaciones previas (en `features/plannedExpenses/components/`
 * y `features/dailyComparison/components/`). El padre elige la
 * variante visual con la prop `variant`.
 *
 * Estructura común (ambas variantes):
 *  - Header: fecha (con prefijo "Hoy ·" si aplica) + delta del día.
 *  - Lista de items (uno por concepto).
 *  - Subtotal al pie: planeado / real.
 *
 * Diferencias entre variantes:
 *  - `icons` (default): cada item muestra un glifo de status con
 *    color semántico. Adecuado para vista densa (plannedExpenses).
 *  - `bars`: cada item muestra dos barras horizontales
 *    (planeado translúcido debajo, real encima). Adecuado para
 *    vista analítica (dailyComparison).
 */
export function DayComparisonCard({
  day,
  variant = 'icons',
}: DayComparisonCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const dateLabel = isToday(day.fecha)
    ? `Hoy · ${formatDateLong(day.fecha)}`
    : formatDateLong(day.fecha);
  const isEmpty = day.items.length === 0;
  // BUG-018: usar classifyDelta (EPS=0.005) en vez de comparar
  // `totalDelta === 0` directamente. Ver `src/utils/currency.ts`.
  const { isOver } = classifyDelta(day.totalDelta);
  const deltaColor = isOver
    ? colors.danger
    : day.totalDelta < -0.005
      ? colors.accent
      : colors.textPrimary;

  return (
    <View
      style={[
        s.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={s.headerRow}>
        <Text style={[s.date, { color: colors.textPrimary }]}>
          {dateLabel}
        </Text>
        <Text style={[s.delta, { color: deltaColor }]}>
          {day.totalDelta >= 0 ? '+' : ''}
          {formatCurrency(day.totalDelta)}
        </Text>
      </View>

      {isEmpty ? (
        <Text style={[s.empty, { color: colors.textMuted }]}>
          Sin plan ni gastos para este día.
        </Text>
      ) : (
        <View style={s.itemsList}>
          {day.items.map((item, i) => {
            if (variant === 'bars') {
              return (
                <ComparisonRow key={`${item.concepto}-${i}`} item={item} />
              );
            }
            return renderItemWithIcon(item, i, colors);
          })}
        </View>
      )}

      <View style={[s.subtotalRow, { borderTopColor: colors.border }]}>
        <Text style={[s.subtotalLabel, { color: colors.textMuted }]}>
          Total del día
        </Text>
        <View style={s.subtotalNumbers}>
          <Text style={[s.subtotalText, { color: colors.textPrimary }]}>
            {formatCurrency(day.totalPlaneado)}
            <Text style={[s.slash, { color: colors.textMuted }]}>  /  </Text>
            {formatCurrency(day.totalReal)}
          </Text>
        </View>
      </View>
    </View>
  );
}

function renderItemWithIcon(
  item: PlannedVsActualItem,
  index: number,
  colors: ReturnType<typeof useTheme>['colors'],
): React.JSX.Element {
  const meta = STATUS_ICON[item.status];
  const colorKey = STATUS_COLOR_KEY[item.status];
  const iconColor = colors[colorKey];
  return (
    <View key={`${item.concepto}-${index}`} style={s.itemRow}>
      <View style={[s.iconWrap, { backgroundColor: iconColor + '22' }]}>
        <Text style={[s.iconText, { color: iconColor }]}>{meta.glyph}</Text>
      </View>
      <Text
        style={[s.concepto, { color: colors.textPrimary }]}
        numberOfLines={1}
      >
        {item.concepto}
      </Text>
      <View style={s.numbersCol}>
        <Text style={[s.numbersLine, { color: colors.textPrimary }]}>
          {item.planeado > 0 ? formatCurrency(item.planeado) : '—'}
          <Text style={[s.slash, { color: colors.textMuted }]}>  /  </Text>
          {item.real > 0 ? formatCurrency(item.real) : '—'}
        </Text>
        {item.status === 'matched-over' ? (
          <Text style={[s.overTag, { color: colors.warning }]}>
            +{formatCurrency(item.delta)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  date: {
    ...typography.body,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  delta: {
    fontSize: 18,
    fontWeight: '800',
  },
  empty: {
    ...typography.caption,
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
    flex: 1,
    textTransform: 'capitalize',
  },
  numbersCol: {
    alignItems: 'flex-end',
  },
  numbersLine: {
    ...typography.caption,
    fontWeight: '600',
  },
  overTag: {
    ...typography.caption,
    fontSize: 11,
    fontWeight: '700',
  },
  slash: {},
  subtotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  subtotalLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtotalNumbers: {
    flexDirection: 'row',
  },
  subtotalText: {
    ...typography.body,
    fontWeight: '700',
  },
});
