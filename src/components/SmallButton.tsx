import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';

export type SmallButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'ghost';

export interface SmallButtonProps {
  label: string;
  onPress: () => void;
  variant?: SmallButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  /**
   * Etiqueta accesible específica. Si se omite, se usa `label`.
   * Útil cuando el `label` visible no es autoexplicativo (ej. "…").
   */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Botón pequeño reutilizable: unifica los variantes `primary`, `secondary`,
 * `danger` y `ghost` que aparecen duplicados en `CatalogItem`,
 * `RecurringPlanForm`, `SecuritySettingsScreen` y elsewhere.
 *
 * - Respeta los tokens de tema (color y radios/spacing/typography).
 * - Aplica `accessibilityRole="button"` por defecto; el consumidor puede
 *   pasar `accessibilityLabel`/`accessibilityHint` para contexto extra.
 * - `loading` sustituye el `label` por "…" y deshabilita el botón (único
 *   caso donde "…" aparece en pantalla como placeholder temporal).
 */
export function SmallButton({
  label,
  onPress,
  variant = 'secondary',
  disabled = false,
  loading = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: SmallButtonProps): React.JSX.Element {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  const paletteByVariant: Record<
    SmallButtonVariant,
    { bg: string; fg: string; border?: string }
  > = {
    primary: { bg: colors.accent, fg: colors.chipActiveText },
    secondary: { bg: colors.surfaceAlt, fg: colors.textPrimary },
    danger: {
      bg: colors.surfaceAlt,
      fg: colors.danger,
      border: colors.danger,
    },
    ghost: { bg: 'transparent', fg: colors.accent },
  };
  const palette = paletteByVariant[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        s.base,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border ?? 'transparent',
          borderWidth: palette.border ? 1 : 0,
        },
        pressed && !isDisabled && s.pressed,
        isDisabled && s.disabled,
        style as never,
      ]}
    >
      <Text style={[s.text, { color: palette.fg }]}>{loading ? '…' : label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});