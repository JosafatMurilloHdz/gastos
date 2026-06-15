import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { AccountCard } from './components/AccountCard';
import { ResetConfirmSheet } from '../../components/ResetConfirmSheet';
import { useAccounts } from '../../hooks/useAccounts';
import { ResetService } from '../../services/ResetService';
import { colors, radii, spacing, typography } from '../../theme';
import { formatCurrency } from '../../utils/currency';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Cuentas'>;

export function AccountsScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { accounts, refresh } = useAccounts();
  const [resetSheetVisible, setResetSheetVisible] = useState(false);

  const total = useMemo(
    () => accounts.reduce((sum, acc) => sum + acc.saldo, 0),
    [accounts],
  );

  async function handleReset(): Promise<void> {
    await ResetService.resetAllData();
    await refresh();
    Alert.alert(
      'Datos borrados',
      'La base de datos se restableció a su estado inicial.',
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Cuentas"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Saldo total disponible</Text>
          <Text style={styles.totalAmount}>{formatCurrency(total)}</Text>
          <Text style={styles.totalHint}>
            Solo puedes agregar saldo. Los gastos se descuentan automáticamente
            al registrarse.
          </Text>
        </View>

        {accounts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No hay cuentas. Cierra y vuelve a abrir la app para inicializarlas.
            </Text>
          </View>
        ) : (
          accounts.map((acc) => (
            <AccountCard key={acc.id} account={acc} onSaved={refresh} />
          ))
        )}

        <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>Zona peligrosa</Text>
          <Text style={styles.dangerHint}>
            Restablece la base de datos a su estado inicial. No se puede
            deshacer.
          </Text>
          <Pressable
            onPress={() => setResetSheetVisible(true)}
            style={({ pressed }) => [
              styles.dangerButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.dangerButtonText}>Borrar datos</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ResetConfirmSheet
        visible={resetSheetVisible}
        onClose={() => setResetSheetVisible(false)}
        onConfirm={handleReset}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  totalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  totalLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  totalAmount: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: -1,
  },
  totalHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  empty: {
    padding: spacing.lg,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  dangerZone: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  dangerTitle: {
    ...typography.caption,
    color: colors.danger,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  dangerHint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  dangerButton: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.danger,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  dangerButtonText: {
    ...typography.button,
    color: colors.danger,
  },
  pressed: { opacity: 0.85 },
});
