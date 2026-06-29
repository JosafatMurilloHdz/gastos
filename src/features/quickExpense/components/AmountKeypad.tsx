import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing } from '../../../theme';

export interface AmountKeypadProps {
  value: string;
  onChange: (next: string) => void;
}

// Bugfix 2026-06-26: el keypad no tenía botón "." (decimal), así que
// era imposible ingresar montos fraccionados aunque el handler de
// "." existía desde el inicio. Disposición 4×4 estilo calculadora:
// "." en la posición natural (arriba a la derecha del dígito 6).
// "00" se mueve a su propio renglón (atajo, se usa con menos
// frecuencia). El handler de "⌫" con long-press → "C" se mantiene.
const KEYS: ReadonlyArray<ReadonlyArray<string | null>> = [
  ['1', '2', '3', '⌫'],
  ['4', '5', '6', '.'],
  ['7', '8', '9', '0'],
  [null, '00', null, null],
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
          {row.map((k, j) => {
            if (k === null) {
              // Celda vacía (hueco de la rejilla 4×4 donde va el "00").
              return <View key={`empty-${i}-${j}`} style={s.key} />;
            }
            const isBackspace = k === '⌫';
            const isDot = k === '.';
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
                    : isDot
                      ? 'Punto decimal'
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
