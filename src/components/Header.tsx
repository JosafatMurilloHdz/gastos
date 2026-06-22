import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native';
import { useTheme, spacing, typography } from '../theme';

export interface HeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  right?: React.ReactNode;
}

export function Header({
  title,
  onBack,
  backLabel = '← Inicio',
  right,
}: HeaderProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={[s.container, { borderBottomColor: colors.border, backgroundColor: colors.bg }]}>
      <View style={s.side}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            accessibilityHint="Vuelve a la pantalla anterior"
            style={({ pressed }) => [s.backHit, pressed && s.pressed]}
          >
            <Text style={[s.backText, { color: colors.accent }]}>{backLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={[s.title, { color: colors.textPrimary }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[s.side, s.sideRight]}>{right}</View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  side: {
    minWidth: 90,
    alignItems: 'flex-start',
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  backHit: {
    paddingVertical: spacing.xs,
  },
  pressed: { opacity: 0.6 },
  backText: {
    ...typography.body,
    fontWeight: '600',
  },
  title: {
    ...typography.title,
    flex: 1,
    textAlign: 'center',
  },
});
