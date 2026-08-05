import React from 'react';
import { ScrollView, StyleSheet, Text, Pressable } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';

export type FilterType = 'ALL' | 'EXPENSE' | 'DEPOSIT' | 'TRANSFER';

interface FilterChipsProps {
  selected: FilterType;
  onChange: (type: FilterType) => void;
}

const OPTIONS: Array<{ key: FilterType; label: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'EXPENSE', label: 'Gastos' },
  { key: 'DEPOSIT', label: 'Depósitos' },
  { key: 'TRANSFER', label: 'Traspasos' },
];

export function FilterChips({ selected, onChange }: FilterChipsProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.container}
    >
      {OPTIONS.map(opt => {
        const isActive = selected === opt.key;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[
              s.chip,
              {
                backgroundColor: isActive ? colors.textPrimary : colors.surface,
                borderColor: isActive ? colors.textPrimary : colors.border,
              }
            ]}
          >
            <Text style={[s.label, { color: isActive ? colors.bg : colors.textSecondary }]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
});
