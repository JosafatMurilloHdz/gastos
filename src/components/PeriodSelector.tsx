import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';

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
  const { colors } = useTheme();

  return (
    <View style={[s.row, { backgroundColor: colors.surfaceAlt }]}>
      {options.map((opt) => {
        const isActive = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={({ pressed }) => [
              s.option,
              isActive && { backgroundColor: colors.accent },
              pressed && s.pressed,
            ]}
          >
            <Text
              style={[
                s.label,
                { color: isActive ? colors.chipActiveText : colors.textSecondary },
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

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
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
  pressed: { opacity: 0.85 },
  label: {
    ...typography.button,
    fontSize: 14,
  },
});
