import React, { useMemo } from 'react';
import { View, StyleSheet, Text as RNText } from 'react-native';
import Svg, { Path, G, Circle, Text as SvgText } from 'react-native-svg';
import { describeArc } from '../utils/geometry';
import { useTheme, typography, spacing } from '../theme';
import { formatCurrency } from '../utils/currency';

export interface DonutChartData {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutChartData[];
  size?: number;
  strokeWidth?: number;
  totalLabel?: string;
  totalValue?: number;
}

export function DonutChart({
  data,
  size = 200,
  strokeWidth = 30,
  totalLabel = 'Total',
  totalValue,
}: DonutChartProps): React.JSX.Element {
  const { colors } = useTheme();

  const radius = (size - strokeWidth) / 2;
  const center = size / 2;

  const validData = data.filter((d) => d.value > 0);
  const total = useMemo(() => {
    return totalValue !== undefined
      ? totalValue
      : validData.reduce((acc, curr) => acc + curr.value, 0);
  }, [validData, totalValue]);

  const arcs = useMemo(() => {
    if (total === 0) return [];
    
    let currentAngle = 0;
    return validData.map((item) => {
      const angle = (item.value / total) * 360;
      const arc = describeArc(
        center,
        center,
        radius,
        currentAngle,
        currentAngle + angle,
      );
      currentAngle += angle;
      return {
        ...item,
        arc,
      };
    });
  }, [validData, total, center, radius]);

  if (total === 0 || validData.length === 0) {
    return (
      <View style={[styles.emptyContainer, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={colors.border}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray="4 4"
          />
        </Svg>
        <View style={styles.centerTextContainer}>
          <RNText style={[styles.emptyLabel, { color: colors.textMuted }]}>
            Sin datos
          </RNText>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <G>
          {arcs.map((item, index) => (
            <Path
              key={`${item.label}-${index}`}
              d={item.arc}
              stroke={item.color}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeLinecap="round"
            />
          ))}
        </G>
      </Svg>
      <View style={styles.centerTextContainer}>
        <RNText style={[styles.totalLabel, { color: colors.textSecondary }]}>
          {totalLabel}
        </RNText>
        <RNText
          style={[styles.totalValue, { color: colors.textPrimary }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatCurrency(total)}
        </RNText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTextContainer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  totalValue: {
    ...typography.title,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  emptyLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
