import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radii, spacing, typography } from '../../../theme';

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
    <View style={styles.container}>
      {KEYS.map((row, rowIdx) => (
        <View key={rowIdx} style={styles.row}>
          {row.map((digit) => (
            <PadButton key={digit} label={digit} onPress={() => handleDigit(digit)} />
          ))}
        </View>
      ))}
      <View style={styles.row}>
        {showBiometric ? (
          <PadButton label={biometricLabel} variant="ghost" onPress={handleBiometric} />
        ) : (
          <View style={styles.placeholder} />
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
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        variant === 'ghost' && styles.keyGhost,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.keyLabel,
          variant === 'ghost' && styles.keyLabelGhost,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  keyGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  pressed: {
    opacity: 0.6,
  },
  keyLabel: {
    ...typography.display,
    color: colors.textPrimary,
    fontSize: 28,
  },
  keyLabelGhost: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.accent,
  },
  placeholder: {
    width: 76,
    height: 76,
  },
});
