import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme, radii, spacing, typography } from '../theme';
import { BackupService } from '../services/BackupService';

export function BackupReminderBanner(): React.JSX.Element | null {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const [show, setShow] = useState(false);

  useEffect(() => {
    BackupService.shouldShowReminder().then(setShow);
  }, []);

  async function handleDismiss() {
    await BackupService.dismissReminder();
    setShow(false);
  }

  function handleGoToSettings() {
    navigation.navigate('Ajustes');
    setShow(false);
  }

  if (!show) return null;

  return (
    <View style={[s.banner, { backgroundColor: colors.surfaceAlt, borderColor: colors.accent }]}>
      <View style={s.header}>
        <Text style={[s.title, { color: colors.accent }]}>💡 Respalda tus datos</Text>
        <Pressable onPress={() => void handleDismiss()} hitSlop={10}>
          <Text style={[s.close, { color: colors.textMuted }]}>✕</Text>
        </Pressable>
      </View>
      <Text style={[s.subtitle, { color: colors.textSecondary }]}>
        Hace más de 7 días que no respaldas tu información manualmente. Activa el auto-respaldo o exporta una copia.
      </Text>
      <Pressable onPress={handleGoToSettings} style={[s.button, { backgroundColor: colors.accent }]}>
        <Text style={[s.buttonText, { color: colors.chipActiveText }]}>Configurar Respaldo</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  banner: {
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.caption,
    fontWeight: '700',
  },
  close: {
    ...typography.caption,
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.caption,
  },
  button: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  buttonText: {
    ...typography.caption,
    fontWeight: '700',
  },
});
