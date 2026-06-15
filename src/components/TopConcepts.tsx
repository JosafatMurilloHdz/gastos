import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';
import type { TopConceptItem } from '../services/HistoryService';

export interface TopConceptsProps {
  items: TopConceptItem[];
  title?: string;
}

export function TopConcepts({ items, title }: TopConceptsProps): React.JSX.Element {
  const max = Math.max(...items.map((i) => i.monto), 1);

  return (
    <View style={styles.card}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {items.length === 0 ? (
        <Text style={styles.empty}>Sin gastos en este período.</Text>
      ) : (
        items.map((item, i) => {
          const widthPct = (item.monto / max) * 100;
          return (
            <View key={`${item.nombre}-${i}`} style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.nombre} numberOfLines={1}>
                  {item.nombre}
                </Text>
                <Text style={styles.count}>
                  {item.count} {item.count === 1 ? 'vez' : 'veces'}
                </Text>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${widthPct}%` },
                  ]}
                />
              </View>
              <Text style={styles.monto}>{formatCurrency(item.monto)}</Text>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  title: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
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
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  count: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
  },
  barTrack: {
    flex: 1,
    height: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
  },
  monto: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    minWidth: 80,
    textAlign: 'right',
  },
});
