import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, radii, spacing, typography } from '../theme';
import { useAppUpdater } from '../hooks/useAppUpdater';

/**
 * Aviso discreto (estilo Snackbar/Banner no intrusivo como `Lua` UI-087) que
 * informa cuando hay una nueva release disponible sin interrumpir el registro rápido.
 */
export function UpdateBanner(): React.JSX.Element | null {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { availableRelease, isBannerVisible, openSheet, dismissBanner } =
    useAppUpdater();

  if (!isBannerVisible || !availableRelease) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { top: insets.top + spacing.sm }]}
    >
      <View
        style={[
          styles.banner,
          {
            backgroundColor: colors.surface,
            borderColor: colors.accent,
            shadowColor: colors.shadow,
          },
        ]}
      >
        <Text
          style={[styles.text, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          Nueva versión disponible: v{availableRelease.version}
        </Text>
        <Pressable
          onPress={openSheet}
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: colors.accent },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Ver actualización versión ${availableRelease.version}`}
        >
          <Text style={styles.actionText}>Ver</Text>
        </Pressable>
        <Pressable
          onPress={dismissBanner}
          hitSlop={8}
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Cerrar aviso de actualización"
        >
          <Text style={[styles.closeText, { color: colors.textMuted }]}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 40,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    elevation: 6,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  text: {
    ...typography.caption,
    fontWeight: '600',
    flex: 1,
  },
  actionButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm,
  },
  actionText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  closeButton: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  closeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
