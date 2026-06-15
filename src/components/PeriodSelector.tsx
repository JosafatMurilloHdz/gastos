import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';

export interface PeriodOption<T extends string> {
  key: T;
  label: string;
}

export interface PeriodSelectorProps<T extends string> {
  value: T;
  options: ReadonlyArray<PeriodOption<T>>;
  onChange: (period: T) => void;
}

export function PeriodSelector<T extends string>({
  value,
  options,
  onChange,
}: PeriodSelectorProps<T>): React.JSX.Element {
  return (
    <View style={styles.row}>
      {options.map((opt) => {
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
              style={[styles.label, isActive && styles.labelActive]}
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
