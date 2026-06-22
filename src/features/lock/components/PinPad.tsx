import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme, radii, spacing, typography } from '../../../theme';

interface PinPadProps {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  onBiometric?: () => void;
  biometricLabel?: string;
  showBiometric: boolean;
  disabled?: boolean;
}

const KEYS: string[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function PinPad({
  onDigit,
  onDelete,
  onBiometric,
  biometricLabel = 'Biometría',
  showBiometric,
  disabled,
}: PinPadProps): React.JSX.Element {
  function handleDigit(digit: string) {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onDigit(digit);
  }

  function handleDelete() {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onDelete();
  }

  function handleBiometric() {
    if (disabled || !onBiometric) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onBiometric();
  }

  return (
    <View style={s.container}>
      {KEYS.map((row, rowIdx) => (
        <View key={rowIdx} style={s.row}>
          {row.map((digit) => (
            <PadButton key={digit} label={digit} onPress={() => handleDigit(digit)} />
          ))}
        </View>
      ))}
      <View style={s.row}>
        {showBiometric ? (
          <PadButton label={biometricLabel} variant="ghost" onPress={handleBiometric} />
        ) : (
          <View style={s.placeholder} />
        )}
        <PadButton label="0" onPress={() => handleDigit('0')} />
        <PadButton label="⌫" variant="ghost" onPress={handleDelete} />
      </View>
    </View>
  );
}

interface PadButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'digit' | 'ghost';
}

function PadButton({ label, onPress, variant = 'digit' }: PadButtonProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        s.key,
        variant === 'digit' && { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && s.pressed,
      ]}
    >
      <Text
        style={[
          s.keyLabel,
          { color: colors.textPrimary },
          variant === 'ghost' && { fontSize: 16, fontWeight: '600', color: colors.accent },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  key: {
    width: 76,
    height: 76,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.6,
  },
  keyLabel: {
    ...typography.display,
    fontSize: 28,
  },
  placeholder: {
    width: 76,
    height: 76,
  },
});
