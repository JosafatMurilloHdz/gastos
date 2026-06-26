import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';

export interface DateNavigatorProps {
  label: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  isCurrentPeriod: boolean;
}

export function DateNavigator({
  label,
  onPrev,
  onNext,
  onToday,
  isCurrentPeriod,
}: DateNavigatorProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={[s.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        onPress={onPrev}
        hitSlop={10}
        style={({ pressed }) => [s.arrow, { backgroundColor: colors.surfaceAlt }, pressed && s.pressed]}
      >
        <Text style={[s.arrowText, { color: colors.accent }]}>‹</Text>
      </Pressable>
      <View style={s.center}>
        <Text style={[s.label, { color: colors.textPrimary }]} numberOfLines={1}>
          {label}
        </Text>
        {!isCurrentPeriod ? (
          <Pressable onPress={onToday} hitSlop={8}>
            <Text style={[s.todayLink, { color: colors.accent }]}>Ir a hoy</Text>
          </Pressable>
        ) : null}
      </View>
      <Pressable
        onPress={onNext}
        hitSlop={10}
        style={({ pressed }) => [s.arrow, { backgroundColor: colors.surfaceAlt }, pressed && s.pressed]}
      >
        <Text style={[s.arrowText, { color: colors.accent }]}>›</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  arrow: {
    // AC-002: 44x44 (Apple HIG / Material Design mínimo). Antes
    // 36x36 → usuarios con manos grandes fallaban el tap.
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 30,
  },
  pressed: { opacity: 0.7 },
  center: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  label: {
    ...typography.body,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  todayLink: {
    ...typography.caption,
    fontWeight: '600',
  },
});
