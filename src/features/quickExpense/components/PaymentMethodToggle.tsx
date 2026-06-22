import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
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
  const { colors } = useTheme();

  return (
    <View style={[s.row, { backgroundColor: colors.surfaceAlt }]}>
      {OPTIONS.map((opt) => {
        const isActive = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={`Método de pago: ${opt.label}`}
            accessibilityState={{ checked: isActive, disabled }}
            style={({ pressed }) => [
              s.option,
              isActive && { backgroundColor: colors.chipActiveBg },
              pressed && !disabled && s.optionPressed,
            ]}
          >
            <Text
              style={[
                s.label,
                { color: isActive ? colors.chipActiveText : colors.textSecondary },
                disabled && s.labelDisabled,
              ]}
              accessibilityLabel={undefined}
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
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  optionPressed: {
    opacity: 0.85,
  },
  label: {
    ...typography.button,
    fontSize: 14,
  },
  labelDisabled: {
    opacity: 0.4,
  },
});
