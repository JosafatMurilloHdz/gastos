import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import type { Period } from '../utils/date';

export interface PeriodSelectorProps {
  value: Period;
  onChange: (period: Period) => void;
}

const OPTIONS: ReadonlyArray<{ key: Period; label: string }> = [
  { key: 'day', label: 'Día' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mes' },
  { key: 'year', label: 'Año' },
];

export function PeriodSelector({ value, onChange }: PeriodSelectorProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {OPTIONS.map((opt) => {
        const isActive = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={({ pressed }) => [
              styles.option,
              isActive && styles.optionActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.label,
                isActive && styles.labelActive,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  option: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  optionActive: {
    backgroundColor: colors.accent,
  },
  pressed: { opacity: 0.85 },
  label: {
    ...typography.button,
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.chipActiveText,
  },
});
