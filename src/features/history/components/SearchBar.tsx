import React, { useState, useEffect } from 'react';
import { StyleSheet, TextInput, View, Pressable, Text } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';

export interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Buscar...' }: SearchBarProps): React.JSX.Element {
  const { colors } = useTheme();
  const [internalVal, setInternalVal] = useState(value);

  useEffect(() => {
    setInternalVal(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(internalVal);
    }, 300);
    return () => clearTimeout(timer);
  }, [internalVal, onChange]);

  return (
    <View style={[s.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[s.icon, { color: colors.textMuted }]}>🔍</Text>
      <TextInput
        style={[s.input, { color: colors.textPrimary }]}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={internalVal}
        onChangeText={setInternalVal}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {internalVal.length > 0 && (
        <Pressable onPress={() => setInternalVal('')} hitSlop={10}>
          <Text style={[s.clear, { color: colors.textMuted }]}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    padding: 0,
    margin: 0,
  },
  clear: {
    fontSize: 16,
    padding: spacing.xs,
  },
});
