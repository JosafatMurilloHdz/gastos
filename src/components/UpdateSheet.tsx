import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useAppUpdater } from '../hooks/useAppUpdater';
import { Sheet } from './Sheet';

/**
 * Hoja modal para anunciar, descargar (con progreso y verificación SHA-256)
 * e instalar una nueva release de Gastos desde GitHub Releases.
 * Sigue la misma línea visual y de mensajes que `UpdateSheet` en Lua.
 */
export function UpdateSheet(): React.JSX.Element | null {
  const { colors } = useTheme();
  const {
    availableRelease,
    isSheetVisible,
    isDownloading,
    progress,
    statusMessage,
    error,
    startUpdate,
    closeSheet,
  } = useAppUpdater();

  if (!availableRelease) return null;

  const pct = Math.round(progress * 100);
  const sizeText =
    availableRelease.sizeMb > 0
      ? `Tamaño aproximado: ${availableRelease.sizeMb.toFixed(1)} MB · Conserva todos tus datos.`
      : 'Conserva todos tus datos.';

  return (
    <Sheet
      visible={isSheetVisible}
      onClose={closeSheet}
      dismissOnBackdrop={!isDownloading}
    >
      <View style={styles.headerRow}>
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: colors.accent + '1F' },
          ]}
        >
          <Text style={[styles.iconGlyph, { color: colors.accent }]}>↓</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            ¡Nueva versión lista! (v{availableRelease.version})
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {sizeText}
          </Text>
        </View>
      </View>

      <ScrollView
        style={[
          styles.changelogBox,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
        contentContainerStyle={styles.changelogContent}
      >
        <Text style={[styles.changelogText, { color: colors.textPrimary }]}>
          {availableRelease.changelog}
        </Text>
      </ScrollView>

      {statusMessage ? (
        <View style={styles.statusRow}>
          {isDownloading ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : null}
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            {statusMessage}
          </Text>
        </View>
      ) : null}

      {isDownloading ? (
        <View style={styles.progressWrap}>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.accent,
                  width: `${Math.max(4, pct)}%`,
                },
              ]}
            />
          </View>
          {progress > 0 ? (
            <Text style={[styles.progressLabel, { color: colors.textMuted }]}>
              {pct}%
            </Text>
          ) : null}
        </View>
      ) : null}

      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          onPress={closeSheet}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={isDownloading ? 'Cancelar descarga' : 'Actualizar más tarde'}
        >
          <Text style={[styles.secondaryText, { color: colors.textPrimary }]}>
            {isDownloading ? 'Cancelar' : 'Más tarde'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => void startUpdate()}
          disabled={isDownloading}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.accent },
            pressed && styles.pressed,
            isDownloading && styles.disabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Actualizar ahora"
        >
          <Text style={styles.primaryText}>
            {isDownloading ? 'Actualizando…' : 'Actualizar ahora'}
          </Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGlyph: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.title,
  },
  meta: {
    ...typography.caption,
  },
  changelogBox: {
    maxHeight: 180,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  changelogContent: {
    padding: spacing.md,
  },
  changelogText: {
    ...typography.body,
    lineHeight: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusText: {
    ...typography.caption,
    flex: 1,
  },
  progressWrap: {
    gap: spacing.xs,
  },
  progressTrack: {
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  progressLabel: {
    ...typography.caption,
    textAlign: 'right',
    fontWeight: '600',
  },
  errorText: {
    ...typography.caption,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    ...typography.button,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.55,
  },
});
