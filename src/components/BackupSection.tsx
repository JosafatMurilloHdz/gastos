import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useBackup } from '../hooks/useBackup';
import { RestoreConfirmSheet } from './RestoreConfirmSheet';
import { BackupService } from '../services/BackupService';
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

  function buildSummary(payload: BackupPayload): BackupSummary {
    return {
      schemaVersion: payload.schemaVersion,
      appVersion: payload.appVersion,
      exportedAt: payload.exportedAt,
      totalRows:
        payload.tables.cuentas.length +
        payload.tables.conceptos.length +
        payload.tables.gastosReales.length +
        payload.tables.gastosPrevistos.length +
        payload.tables.depositos.length +
        payload.tables.transferencias.length +
        payload.tables.catalogoConceptos.length +
        payload.tables.planesRecurrentes.length,
      counts: {
        cuentas: payload.tables.cuentas.length,
        conceptos: payload.tables.conceptos.length,
        gastosReales: payload.tables.gastosReales.length,
        gastosPrevistos: payload.tables.gastosPrevistos.length,
        depositos: payload.tables.depositos.length,
        transferencias: payload.tables.transferencias.length,
        catalogoConceptos: payload.tables.catalogoConceptos.length,
        planesRecurrentes: payload.tables.planesRecurrentes.length,
      },
    };
  }

  async function handlePickRestore() {
    if (isBusy) return;
    try {
      const payload = await BackupService.pickBackupFile();
      if (!payload) return;
      setPendingSummary(buildSummary(payload));
      setPendingPayload(payload);
      // Flujo simplificado: tras pickear el archivo, abrimos directamente
      // el sheet de vista previa. Sin PIN, sin palabra mágica. El sheet
      // muestra el resumen y dos botones (Aceptar / Cancelar).
      setRestoreVisible(true);
    } catch (err) {
      Alert.alert(
        'Archivo no válido',
        err instanceof Error ? err.message : 'No se pudo leer el archivo',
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
