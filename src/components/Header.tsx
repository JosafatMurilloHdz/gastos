import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native';
import { colors, spacing, typography } from '../theme';

export interface HeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
}

export function Header({
  title,
  onBack,
  backLabel = '← Inicio',
}: HeaderProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <View style={styles.side}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={12}
            style={({ pressed }) => [styles.backHit, pressed && styles.pressed]}
          >
            <Text style={styles.backText}>{backLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.bg,
  },
  side: {
    minWidth: 90,
    alignItems: 'flex-start',
  },
  backHit: {
    paddingVertical: spacing.xs,
  },
  pressed: { opacity: 0.6 },
  backText: {
    ...typography.body,
    color: colors.accent,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
});
