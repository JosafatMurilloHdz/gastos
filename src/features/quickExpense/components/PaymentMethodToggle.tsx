import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import type { AccountType } from '../../../types/models';

export interface PaymentMethodToggleProps {
  value: AccountType;
  onChange: (next: AccountType) => void;
  disabled?: boolean;
}

const OPTIONS: ReadonlyArray<{ key: AccountType; label: string }> = [
  { key: 'EFECTIVO', label: 'Efectivo' },
  { key: 'TARJETA_DEBITO', label: 'Débito' },
  { key: 'TARJETA_CREDITO', label: 'Crédito' },
];

export function PaymentMethodToggle({
  value,
  onChange,
  disabled,
}: PaymentMethodToggleProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {OPTIONS.map((opt) => {
        const isActive = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            disabled={disabled}
            style={({ pressed }) => [
              styles.option,
              isActive && styles.optionActive,
              pressed && !disabled && styles.optionPressed,
            ]}
          >
            <Text
              style={[
                styles.label,
                isActive && styles.labelActive,
                disabled && styles.labelDisabled,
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
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  optionActive: {
    backgroundColor: colors.chipActiveBg,
  },
  optionPressed: {
    opacity: 0.85,
  },
  label: {
    ...typography.button,
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.chipActiveText,
  },
  labelDisabled: {
    opacity: 0.4,
  },
});
