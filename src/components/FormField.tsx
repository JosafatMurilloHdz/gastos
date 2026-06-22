import React from 'react';
import { StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';

export interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'decimal-pad' | 'numeric';
  autoFocus?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'characters' | 'words';
  autoCorrect?: boolean;
  editable?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /**
   * 'lg' (default para formularios) o 'xl' (para inputs grandes tipo
   * AmountKeypad con fontSize 28). Mantiene consistencia de radii/padding.
   */
  size?: 'lg' | 'xl';
  style?: StyleProp<ViewStyle>;
}

/**
 * Wrapper de `Text` (label) + `TextInput` con estilo consistente.
 * Elimina la duplicación del patrón
 * ```
 * <Text style={[s.label, { color: colors.textSecondary }]}>Concepto</Text>
 * <TextInput value=… onChangeText=… style={[s.input, { … colors.inputBg }]} />
 * ```
 * presente en `CatalogScreen`, `AccountCard`, `RecurringPlanForm`,
 * `QuickExpenseScreen`.
 *
 * - Usa tokens de tema (spacing, radii, typography, colors).
 * - Tipado de `keyboardType` acotado a los reales necesitados.
 * - `accessibilityLabel` en el `TextInput` (mejor TalkBack/VoiceOver).
 * - `label` siempre visible como `accessibilityLabel`-hint: el campo queda
 *   correctamente etiquetado para lectores de pantalla.
 */
export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  autoFocus = false,
  autoCapitalize = 'none',
  autoCorrect = true,
  editable = true,
  accessibilityLabel,
  accessibilityHint,
  size = 'lg',
  style,
}: FormFieldProps): React.JSX.Element {
  const { colors } = useTheme();

  const inputStyle = size === 'xl' ? s.inputXl : s.input;

  return (
    <View style={[s.field, style]}>
      <Text style={[s.label, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
        autoFocus={autoFocus}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        editable={editable}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        style={[
          inputStyle,
          { color: colors.textPrimary, backgroundColor: colors.inputBg },
        ]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  input: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  inputXl: {
    ...typography.body,
    fontSize: 28,
    fontWeight: '700',
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});