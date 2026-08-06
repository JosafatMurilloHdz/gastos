import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useBackup } from '../hooks/useBackup';
import { RestoreConfirmSheet } from './RestoreConfirmSheet';
import { BackupService, buildSummary } from '../services/BackupService';
import type { BackupPayload, BackupSummary } from '../types/backup';

export function BackupSection(): React.JSX.Element {
  const { colors } = useTheme();
  const {
    isExporting,
    isImporting,
    error,
    exportBackup,
    restoreFromPayload,
    clearError,
  } = useBackup();
  const [restoreVisible, setRestoreVisible] = useState(false);
  const [pendingSummary, setPendingSummary] = useState<BackupSummary | null>(null);
  // Payload ya validado por `pickBackupFile` en `handlePickRestore`.
  // Se conserva en estado para NO volver a abrir el file picker en la
  // confirmación (BUG-RESTORE-1: el ciclo file picker + RESTAURAR).
  const [pendingPayload, setPendingPayload] = useState<BackupPayload | null>(null);

  const isBusy = isExporting || isImporting;

  async function handleExport() {
    if (isBusy) return;
    const result = await exportBackup();
    if (!result) return;
    // UX1-012: solo mostrar alerta si el usuario realmente
    // compartió (o si el share sheet no está disponible, en cuyo
    // caso el archivo se generó y queda accesible vía Files app).
    // Si canceló la hoja de compartir, no mostramos nada.
    if (result.action === 'dismissed') return;
    if (result.action === 'unavailable') {
      Alert.alert(
        'Respaldo generado',
        `Se generó el archivo "${result.fileName}" con ${result.summary.totalRows} registros. La hoja de compartir no está disponible; búscalo en la carpeta de archivos recientes de tu dispositivo.`,
      );
      return;
    }
    Alert.alert(
      'Respaldo generado',
      `Se generó el archivo "${result.fileName}" con ${result.summary.totalRows} registros. Si no se abrió la hoja de compartir, búscalo en la carpeta de archivos recientes de tu dispositivo.`,
    );
  }

  async function handlePickRestore() {
    if (isBusy) return;
    try {
      const result = await BackupService.pickBackupFile();
      if (!result) return;

      const { payload, signatureWarning } = result;

      const proceedWithRestore = () => {
        setPendingSummary(buildSummary(payload));
        setPendingPayload(payload);
        setRestoreVisible(true);
      };

      if (signatureWarning) {
        Alert.alert(
          'Advertencia de Seguridad',
          'La firma del respaldo no es válida. Esto ocurre si el archivo proviene de otro dispositivo o si modificaste tus datos manualmente.\n\n¿Estás seguro de que deseas importar este archivo bajo tu propio riesgo?',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Importar',
              style: 'destructive',
              onPress: proceedWithRestore,
            },
          ]
        );
      } else {
        proceedWithRestore();
      }
    } catch (err) {
      Alert.alert(
        'Archivo no válido',
        err instanceof Error ? err.message : 'No se pudo leer el archivo'
      );
    }
  }

  function handleCloseRestoreSheet() {
    setRestoreVisible(false);
    // El payload sigue siendo válido en caso de que el usuario reabra el sheet,
    // pero al confirmar exitosamente se limpia para forzar un pick fresco.
  }

  async function handleConfirmRestore() {
    if (isBusy) return;
    if (!pendingPayload) return;
    const payload = pendingPayload;
    const result = await restoreFromPayload(payload);
    if (result) {
      // Consumir el payload: si el usuario quiere restaurar de nuevo, debe
      // volver a pickear el archivo (evita re-restaurar el mismo archivo
      // dos veces por accidente).
      setPendingPayload(null);
      setPendingSummary(null);
      Alert.alert(
        'Restauración completa',
        `Se restauraron ${result.summary.totalRows} registros del respaldo.`,
      );
    }
  }

  React.useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [
        { text: 'OK', onPress: clearError },
      ]);
    }
  }, [error, clearError]);

  return (
    <View>
      <View style={s.section}>
        <Text style={[s.sectionTitle, { color: colors.textSecondary }]}>Respaldo</Text>
        <Text style={[s.sectionHint, { color: colors.textMuted }]}>
          Exporta tus datos a un archivo JSON para guardarlos fuera del dispositivo,
          o importa un respaldo previo para restaurar la información. La restauración
          reemplaza todos los datos actuales.
        </Text>
      </View>

      <Pressable
        onPress={() => void handleExport()}
        disabled={isBusy}
        style={({ pressed }) => [
          s.actionRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
          pressed && s.pressed,
          isBusy && s.disabled,
        ]}
      >
        <View style={s.rowText}>
          <Text style={[s.rowTitle, { color: colors.textPrimary }]}>
            Exportar respaldo
          </Text>
          <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
            Guarda un archivo JSON con todos tus datos
          </Text>
        </View>
        {isExporting ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Text style={[s.chevron, { color: colors.accent }]}>↗</Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => void handlePickRestore()}
        disabled={isBusy}
        style={({ pressed }) => [
          s.actionRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
          pressed && s.pressed,
          isBusy && s.disabled,
        ]}
      >
        <View style={s.rowText}>
          <Text style={[s.rowTitle, { color: colors.textPrimary }]}>
            Restaurar respaldo
          </Text>
          <Text style={[s.rowSubtitle, { color: colors.textMuted }]}>
            Importa un archivo JSON y reemplaza los datos actuales
          </Text>
        </View>
        {isImporting ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Text style={[s.chevron, { color: colors.textPrimary }]}>›</Text>
        )}
      </Pressable>

      <RestoreConfirmSheet
        visible={restoreVisible}
        pendingSummary={pendingSummary}
        onClose={handleCloseRestoreSheet}
        onConfirm={handleConfirmRestore}
      />
    </View>
  );
}

const s = StyleSheet.create({
  section: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionTitle: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  sectionHint: {
    ...typography.caption,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    ...typography.body,
    fontWeight: '600',
  },
  rowSubtitle: {
    ...typography.caption,
  },
  chevron: {
    ...typography.title,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
});
