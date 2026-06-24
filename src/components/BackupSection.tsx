import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useBackup } from '../hooks/useBackup';
import { useAppLock } from '../hooks/useAppLock';
import { RestoreConfirmSheet } from './RestoreConfirmSheet';
import { PinConfirmModal } from './PinConfirmModal';
import { BackupService } from '../services/BackupService';
import type { BackupSummary } from '../types/backup';

export function BackupSection(): React.JSX.Element {
  const { colors } = useTheme();
  const { status: lockStatus } = useAppLock();
  const {
    isExporting,
    isImporting,
    error,
    exportBackup,
    pickAndRestore,
    clearError,
  } = useBackup();
  const [restoreVisible, setRestoreVisible] = useState(false);
  const [pinConfirmVisible, setPinConfirmVisible] = useState(false);
  const [pendingSummary, setPendingSummary] = useState<BackupSummary | null>(null);

  const isBusy = isExporting || isImporting;

  async function handleExport() {
    if (isBusy) return;
    const result = await exportBackup();
    if (result) {
      Alert.alert(
        'Respaldo generado',
        `Se generó el archivo "${result.fileName}" con ${result.summary.totalRows} registros. Si no se abrió la hoja de compartir, búscalo en la carpeta de archivos recientes de tu dispositivo.`,
      );
    }
  }

  async function handlePickRestore() {
    if (isBusy) return;
    try {
      const payload = await BackupService.pickBackupFile();
      if (!payload) return;
      const summary: BackupSummary = {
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
      setPendingSummary(summary);
      // VUL-3: si hay PIN, exigir verificación antes de abrir el sheet.
      // Si no hay PIN, abrir el sheet directamente.
      if (lockStatus === 'noPin') {
        setRestoreVisible(true);
      } else {
        setPinConfirmVisible(true);
      }
    } catch (err) {
      Alert.alert(
        'Archivo no válido',
        err instanceof Error ? err.message : 'No se pudo leer el archivo',
      );
    }
  }

  async function handleConfirmRestore() {
    if (isBusy) return;
    const result = await pickAndRestore();
    if (result) {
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
        onClose={() => setRestoreVisible(false)}
        onConfirm={handleConfirmRestore}
      />

      <PinConfirmModal
        visible={pinConfirmVisible}
        title="Confirma tu PIN para restaurar"
        message="Ingresa tu PIN para continuar con esta acción destructiva."
        onClose={() => setPinConfirmVisible(false)}
        onVerified={() => setRestoreVisible(true)}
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
