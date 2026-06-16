import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';
import type { TopConceptItem } from '../services/HistoryService';

export interface TopConceptsProps {
  items: TopConceptItem[];
  title?: string;
}

export function TopConcepts({ items, title }: TopConceptsProps): React.JSX.Element {
  const { colors } = useTheme();
  const max = Math.max(...items.map((i) => i.monto), 1);

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {title ? <Text style={[s.title, { color: colors.textSecondary }]}>{title}</Text> : null}
      {items.length === 0 ? (
        <Text style={[s.empty, { color: colors.textMuted }]}>Sin gastos en este período.</Text>
      ) : (
        items.map((item, i) => {
          const widthPct = (item.monto / max) * 100;
          return (
            <View key={`${item.nombre}-${i}`} style={s.row}>
              <View style={s.info}>
                <Text style={[s.nombre, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.nombre}
                </Text>
                <Text style={[s.count, { color: colors.textMuted }]}>
                  {item.count} {item.count === 1 ? 'vez' : 'veces'}
                </Text>
              </View>
              <View style={[s.barTrack, { backgroundColor: colors.surfaceAlt }]}>
                <View
                  style={[
                    s.barFill,
                    { width: `${widthPct}%`, backgroundColor: colors.accent },
                  ]}
                />
              </View>
              <Text style={[s.monto, { color: colors.textPrimary }]}>{formatCurrency(item.monto)}</Text>
            </View>
          );
        })
      )}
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
  title: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  empty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    width: 90,
  },
  nombre: {
    ...typography.body,
    textTransform: 'capitalize',
  },
  count: {
    ...typography.caption,
    fontSize: 11,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  monto: {
    ...typography.body,
    fontWeight: '700',
    minWidth: 80,
    textAlign: 'right',
  },
});
