import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import { useConceptSuggestions } from '../../../hooks/useConceptSuggestions';

export interface ConceptAutocompleteProps {
  value: string;
  onChange: (next: string) => void;
  onCommit: () => void;
}

export function ConceptAutocomplete({
  value,
  onChange,
  onCommit,
}: ConceptAutocompleteProps): React.JSX.Element {
  const suggestions = useConceptSuggestions(value, 5);
  const hasMatches = suggestions.length > 0;

  return (
    <View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Concepto (ej. Café, Gasolina…)"
        placeholderTextColor={colors.textMuted}
        returnKeyType="done"
        onSubmitEditing={onCommit}
        style={styles.input}
      />
      {hasMatches ? (
        <View style={styles.suggestions}>
          {suggestions.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => {
                onChange(s.nombre);
                onCommit();
              }}
              style={({ pressed }) => [
                styles.chip,
                pressed && styles.chipPressed,
              ]}
            >
              <Text style={styles.chipText}>{s.nombre}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  chip: {
    backgroundColor: colors.chipBg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    ...typography.caption,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
});
