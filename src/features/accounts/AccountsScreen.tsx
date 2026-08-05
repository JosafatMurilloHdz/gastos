import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { SetInitialBalancesSheet } from '../../components/SetInitialBalancesSheet';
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
  const [initialBalancesSheetVisible, setInitialBalancesSheetVisible] = useState(false);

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
      {/*
        UX-fix 2026-06-26: el teclado del sistema tapaba los inputs
        de la última `AccountCard` ("Tarjeta de débito", al fondo
        de la lista). Solución en 3 capas:
        1. `KeyboardAvoidingView` con `behavior="height"` en
           Android: el contenedor padre se reduce en alto cuando
           aparece el teclado, lo que fuerza al ScrollView a
           habilitar scroll sobre los inputs visibles.
        2. `automaticallyAdjustKeyboardInsets` + `contentInset
           AdjustmentBehavior="automatic"` en el ScrollView: en
           RN ≥ 0.72, el sistema inserta un padding inferior
           automáticamente para que el input enfocado sea visible.
        3. `keyboardShouldPersistTaps="handled"` + `keyboard
           DismissMode="on-drag"`: UX bonus — el scroll se
           mantiene al interactuar con inputs, y arrastrar hace
           dismiss del teclado (patrón iOS estándar).
      */}
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          contentInsetAdjustmentBehavior="automatic"
        >
          <View style={[s.totalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={s.totalHeader}>
              <Text style={[s.totalLabel, { color: colors.textSecondary }]}>Saldo total disponible</Text>
              <Pressable
                onPress={() => setInitialBalancesSheetVisible(true)}
                style={({ pressed }) => [
                  s.initialBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  pressed && s.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Establecer saldos iniciales"
              >
                <Text style={[s.initialBtnText, { color: colors.accent }]}>⚙ Saldo inicial</Text>
              </Pressable>
            </View>
            <Text style={[s.totalAmount, { color: colors.accent }]}>{formatCurrency(total)}</Text>
            <Text style={[s.totalHint, { color: colors.textMuted }]}>
              Solo puedes agregar saldo. Los gastos se descuentan automáticamente
              al registrarse.
            </Text>
          </View>

          {accounts.every((a) => a.saldo === 0) ? (
            <Pressable
              onPress={() => setInitialBalancesSheetVisible(true)}
              style={({ pressed }) => [
                s.banner,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.accent },
                pressed && s.pressed,
              ]}
            >
              <Text style={[s.bannerTitle, { color: colors.accent }]}>
                💡 Configura tus saldos iniciales
              </Text>
              <Text style={[s.bannerSubtitle, { color: colors.textSecondary }]}>
                Ingresa el dinero con el que inicias en la app (Efectivo, Débito, Crédito, Ahorro) sin afectar tus estadísticas ni el historial.
              </Text>
            </Pressable>
          ) : null}

          {accounts.length === 0 ? (
            <View style={s.empty}>
              <Text style={[s.emptyText, { color: colors.textSecondary }]}>
                No hay cuentas. Cierra y vuelve a abrir la app para inicializarlas.
              </Text>
            </View>
          ) : (
            accounts.map((acc) => (
              <AccountCard key={acc.id} account={acc} accounts={accounts} onSaved={refresh} />
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <SetInitialBalancesSheet
        visible={initialBalancesSheetVisible}
        onClose={() => {
          setInitialBalancesSheetVisible(false);
          void refresh();
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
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
  totalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  initialBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  initialBtnText: {
    ...typography.caption,
    fontWeight: '700',
  },
  banner: {
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.xs,
  },
  bannerTitle: {
    ...typography.caption,
    fontWeight: '700',
  },
  bannerSubtitle: {
    ...typography.caption,
  },
  pressed: {
    opacity: 0.8,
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
