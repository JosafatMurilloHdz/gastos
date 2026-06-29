import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';
import type { PlannedVsActualItem } from '../types/models';

export interface ComparisonRowProps {
  item: PlannedVsActualItem;
}

/**
 * Fila visual que muestra un `PlannedVsActualItem` con:
 * - Nombre del concepto.
 * - Monto planeado y real (a la derecha).
 * - Dos barras horizontales: una translúcida para "planeado" y una
 *   encima para "real" (verde si real ≤ planeado, roja si lo supera).
 *
 * La barra de "real" se superpone a la de "planeado" usando position
 * absolute sobre el mismo track, para que se vea claramente si el real
 * se pasó del planeado (la barra real sobresale visualmente).
 *
 * MEJ-022: movido desde `src/features/dailyComparison/components/`
 * a `src/components/` para que el `DayComparisonCard` consolidado
 * (que vive en `src/components/`) pueda reutilizarlo.
 */
export function ComparisonRow({ item }: ComparisonRowProps): React.JSX.Element {
  const { colors } = useTheme();
  const hasPlaneado = item.planeado > 0;
  const hasReal = item.real > 0;
  const max = Math.max(item.planeado, item.real, 0.0001);
  const planeadoWidth = hasPlaneado ? (item.planeado / max) * 100 : 0;
  const realWidth = hasReal ? (item.real / max) * 100 : 0;
  const isOver = hasPlaneado && hasReal && item.real > item.planeado;
  const realColor = isOver
    ? colors.danger
    : item.status === 'actual-only'
      ? colors.warning
      : colors.accent;

  return (
    <View style={s.row}>
      <View style={s.headerRow}>
        <Text
          style={[s.concept, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {item.concepto}
        </Text>
        <View style={s.amountsRow}>
          {hasPlaneado ? (
            <Text style={[s.amountMuted, { color: colors.textMuted }]}>
              {formatCurrency(item.planeado)}
            </Text>
          ) : null}
          {hasPlaneado && hasReal ? (
            <Text style={[s.slash, { color: colors.textMuted }]}> · </Text>
          ) : null}
          {hasReal ? (
            <Text
              style={[
                s.amount,
                {
                  color: isOver ? colors.danger : colors.textPrimary,
                  fontWeight: '700',
                },
              ]}
            >
              {formatCurrency(item.real)}
            </Text>
          ) : null}
        </View>
      </View>
      {hasPlaneado || hasReal ? (
        <View
          style={[s.barTrack, { backgroundColor: colors.surfaceAlt }]}
          accessibilityLabel={
            `Planeado ${formatCurrency(item.planeado)}, real ${formatCurrency(item.real)}` +
            (isOver ? ` (supera el plan por ${formatCurrency(item.delta)})` : '')
          }
        >
          {hasPlaneado ? (
            <View
              style={[
                s.barFill,
                {
                  width: `${planeadoWidth}%`,
                  backgroundColor: colors.accent + '55',
                },
              ]}
            />
          ) : null}
          {hasReal ? (
            <View
              style={[
                s.barFill,
                {
                  width: `${realWidth}%`,
                  backgroundColor: realColor,
                },
              ]}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  concept: {
    ...typography.body,
    flex: 1,
    textTransform: 'capitalize',
  },
  amountsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  amount: {
    ...typography.body,
  },
  amountMuted: {
    ...typography.caption,
    fontWeight: '600',
  },
  slash: {
    ...typography.caption,
  },
  barTrack: {
    position: 'relative',
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  barFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radii.pill,
  },
});
