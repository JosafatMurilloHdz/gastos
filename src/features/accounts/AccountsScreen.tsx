import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { AccountCard } from './components/AccountCard';
import { useAccounts } from '../../hooks/useAccounts';
import { useTheme, radii, spacing, typography } from '../../theme';
import { formatCurrency } from '../../utils/currency';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Cuentas'>;

export function AccountsScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { accounts, refresh } = useAccounts();

  const total = useMemo(
    () => accounts.reduce((sum, acc) => sum + acc.saldo, 0),
    [accounts],
  );

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Cuentas"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={[s.totalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[s.totalLabel, { color: colors.textSecondary }]}>Saldo total disponible</Text>
          <Text style={[s.totalAmount, { color: colors.accent }]}>{formatCurrency(total)}</Text>
          <Text style={[s.totalHint, { color: colors.textMuted }]}>
            Solo puedes agregar saldo. Los gastos se descuentan automáticamente
            al registrarse.
          </Text>
        </View>

        {accounts.length === 0 ? (
          <View style={s.empty}>
            <Text style={[s.emptyText, { color: colors.textSecondary }]}>
              No hay cuentas. Cierra y vuelve a abrir la app para inicializarlas.
            </Text>
          </View>
        ) : (
          accounts.map((acc) => (
            <AccountCard key={acc.id} account={acc} onSaved={refresh} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  totalCard: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
  },
  totalLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  totalAmount: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
  },
  totalHint: {
    ...typography.caption,
    marginTop: spacing.sm,
  },
  empty: {
    padding: spacing.lg,
  },
  emptyText: {
    ...typography.body,
    textAlign: 'center',
  },
});
