import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';

export interface BarChartDatum {
  label: string;
  value: number;
  highlighted?: boolean;
}

export interface BarChartProps {
  data: BarChartDatum[];
  height?: number;
  title?: string;
}

export function BarChart({
  data,
  height = 120,
  title,
}: BarChartProps): React.JSX.Element {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.card}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={[styles.bars, { height }]}>
        {data.map((d, i) => {
          const barHeight = max > 0 ? (d.value / max) * height : 0;
          return (
            <View key={i} style={styles.column}>
              <Text style={styles.value}>
                {d.value > 0 ? `$${Math.round(d.value)}` : ''}
              </Text>
              <View style={styles.barSpacer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barHeight, d.value > 0 ? 4 : 0),
                      backgroundColor: d.highlighted
                        ? colors.accent
                        : colors.accentMuted,
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  d.highlighted && styles.labelHighlighted,
                ]}
              >
                {d.label}
              </Text>
            </View>
          );
        })}
      </View>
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
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  value: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 9,
  },
  barSpacer: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '70%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 10,
  },
  labelHighlighted: {
    color: colors.accent,
    fontWeight: '700',
  },
});
