import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';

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
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPrev}
        hitSlop={10}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
      >
        <Text style={styles.arrowText}>‹</Text>
      </Pressable>
      <View style={styles.center}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        {!isCurrentPeriod ? (
          <Pressable onPress={onToday} hitSlop={8}>
            <Text style={styles.todayLink}>Ir a hoy</Text>
          </Pressable>
        ) : null}
      </View>
      <Pressable
        onPress={onNext}
        hitSlop={10}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
      >
        <Text style={styles.arrowText}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  arrowText: {
    color: colors.accent,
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
    color: colors.textPrimary,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  todayLink: {
    ...typography.caption,
    color: colors.accent,
  },
});
