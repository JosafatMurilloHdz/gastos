import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing } from '../../../theme';

export interface AmountKeypadProps {
  value: string;
  onChange: (next: string) => void;
}

const KEYS: ReadonlyArray<ReadonlyArray<string>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', '⌫'],
];

export function AmountKeypad({ value, onChange }: AmountKeypadProps): React.JSX.Element {
  const { colors } = useTheme();
  const [backspaceHeld, setBackspaceHeld] = useState(false);

  function handleKey(key: string) {
    if (key === '⌫') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === '00') {
      if (value === '' || value === '0') return;
      if (value.includes('.')) {
        const [int, dec] = value.split('.');
        if (dec && dec.length >= 2) return;
        onChange(`${int}00.${dec || ''}`);
        return;
      }
      onChange(`${value}00`);
      return;
    }
    if (key === '.') {
      if (value.includes('.')) return;
      if (value.length === 0) {
        onChange('0.');
        return;
      }
      onChange(value + '.');
      return;
    }
    const parts = value.split('.');
    if (parts.length === 2 && parts[1]!.length >= 2) return;
    if (value === '0' && key !== '.') {
      onChange(key);
      return;
    }
    onChange(value + key);
  }

  function handleClearAll() {
    onChange('');
  }

  return (
    <View style={s.grid}>
      {KEYS.map((row, i) => (
        <View key={i} style={s.row}>
          {row.map((k) => {
            const isBackspace = k === '⌫';
            const label = isBackspace && backspaceHeld ? 'C' : k;
            return (
              <Pressable
                key={k}
                onPress={() => handleKey(k)}
                onLongPress={
                  isBackspace
                    ? () => {
                        handleClearAll();
                      }
                    : undefined
                }
                onPressIn={
                  isBackspace
                    ? () => {
                        setBackspaceHeld(true);
                      }
                    : undefined
                }
                onPressOut={
                  isBackspace
                    ? () => {
                        setBackspaceHeld(false);
                      }
                    : undefined
                }
                delayLongPress={400}
                accessibilityRole="button"
                accessibilityLabel={
                  isBackspace
                    ? backspaceHeld
                      ? 'Limpiar todo el monto'
                      : 'Borrar dígito; mantén presionado para limpiar todo'
                    : k === '00'
                      ? 'Agregar dos ceros'
                      : `Dígito ${k}`
                }
                hitSlop={4}
                style={({ pressed }) => [
                  s.key,
                  { backgroundColor: colors.surfaceAlt },
                  pressed && { backgroundColor: colors.border },
                ]}
              >
                <Text style={[s.keyLabel, { color: colors.textPrimary }]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grid: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  key: {
    flex: 1,
    height: 64,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyLabel: {
    fontSize: 26,
    fontWeight: '600',
  },
});
