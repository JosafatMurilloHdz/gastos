import React from 'react';
import { ScrollView, StyleSheet, Pressable, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { DEFAULT_CATEGORIES } from '../constants';

interface CategorySelectorProps {
  value: string | null;
  onChange: (cat: string | null) => void;
  disabled?: boolean;
}

export function CategorySelector({ value, onChange, disabled }: CategorySelectorProps) {
  const { colors } = useTheme();

  return (
    <View style={s.container}>
      <Text style={[s.label, { color: colors.textSecondary }]}>Categoría (Opcional)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => onChange(null)}
          disabled={disabled}
          style={({ pressed }) => [
            s.chip,
            { borderColor: colors.border },
            value === null && { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
            value !== null && { backgroundColor: colors.surface },
            pressed && s.pressed,
            disabled && s.disabled,
          ]}
        >
          <Text
            style={[
              s.text,
              value === null ? { color: colors.bg } : { color: colors.textPrimary },
            ]}
          >
            Ninguna
          </Text>
        </Pressable>

        {DEFAULT_CATEGORIES.map((cat) => {
          const isSelected = value === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => onChange(cat)}
              disabled={disabled}
              style={({ pressed }) => [
                s.chip,
                { borderColor: colors.border },
                isSelected && { backgroundColor: colors.accent, borderColor: colors.accent },
                !isSelected && { backgroundColor: colors.surface },
                pressed && s.pressed,
                disabled && s.disabled,
              ]}
            >
              <Text
                style={[
                  s.text,
                  isSelected ? { color: '#FFF' } : { color: colors.textPrimary },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.xl,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  text: {
    ...typography.caption,
    fontWeight: '600',
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
});
