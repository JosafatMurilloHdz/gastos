import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';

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
  const { colors } = useTheme();
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {title ? <Text style={[s.title, { color: colors.textSecondary }]}>{title}</Text> : null}
      <View style={[s.bars, { height }]}>
        {data.map((d) => {
          const barHeight = max > 0 ? (d.value / max) * height : 0;
          return (
            <View key={d.label} style={s.column}>
              <Text 
                style={[s.value, { color: colors.textMuted }]}
                numberOfLines={1} 
                adjustsFontSizeToFit 
                minimumFontScale={0.8}
              >
                {d.value > 0 ? `$${Math.round(d.value)}` : ''}
              </Text>
              <View style={s.barSpacer}>
                <View
                  style={[
                    s.bar,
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
                  s.label,
                  { color: d.highlighted ? colors.accent : colors.textMuted },
                  d.highlighted && s.labelHighlighted,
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
    fontSize: 11,
  },
  barSpacer: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '70%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  label: {
    ...typography.caption,
    fontSize: 10,
  },
  labelHighlighted: {
    fontWeight: '700',
  },
});
