import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Switch, Pressable } from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { BackupService } from '../services/BackupService';

export function BackupSettings(): React.JSX.Element {
  const { colors } = useTheme();
  const [freq, setFreq] = useState(0);

  useEffect(() => {
    BackupService.getFrequencyDays().then(setFreq);
  }, []);

  async function handleToggle(val: boolean) {
    const newFreq = val ? 7 : 0;
    setFreq(newFreq);
    await BackupService.setFrequencyDays(newFreq);
  }

  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={s.row}>
        <View style={s.textContainer}>
          <Text style={[s.title, { color: colors.textPrimary }]}>Auto-Respaldo Local</Text>
          <Text style={[s.desc, { color: colors.textSecondary }]}>
            Genera una copia en tu dispositivo local automáticamente
          </Text>
        </View>
        <Switch
          value={freq > 0}
          onValueChange={(val) => void handleToggle(val)}
          trackColor={{ false: colors.border, true: colors.accent }}
          thumbColor={colors.surface}
        />
      </View>
      {freq > 0 && (
        <View style={s.optionsContainer}>
          <Text style={[s.optionsTitle, { color: colors.textMuted }]}>Frecuencia:</Text>
          <View style={s.optionsRow}>
            {[1, 3, 7, 30].map((d) => (
              <Pressable
                key={d}
                onPress={() => {
                  setFreq(d);
                  void BackupService.setFrequencyDays(d);
                }}
                style={[
                  s.chip,
                  { backgroundColor: freq === d ? colors.accent : colors.surfaceAlt },
                ]}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    s.chipText,
                    { color: freq === d ? colors.chipActiveText : colors.textPrimary },
                  ]}
                >
                  {d} {d === 1 ? 'día' : 'días'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  title: {
    ...typography.body,
    fontWeight: '700',
  },
  desc: {
    ...typography.caption,
    marginTop: 2,
  },
  optionsContainer: {
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  optionsTitle: {
    ...typography.caption,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  chipText: {
    ...typography.caption,
    fontWeight: '600',
  },
});
