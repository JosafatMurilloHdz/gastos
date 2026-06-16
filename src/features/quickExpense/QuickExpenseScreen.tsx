import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { useTheme, radii, spacing, typography } from '../../theme';
import { formatCurrency, parseAmount } from '../../utils/currency';
import { ACCOUNT_SHORT_LABELS } from '../../constants';
import { useAccounts } from '../../hooks/useAccounts';
import { useTodayExpenses } from '../../hooks/useTodayExpenses';
import { useDoubleBackToExit } from '../../hooks/useDoubleBackToExit';
import { Header } from '../../components/Header';
import {
  ExpenseService,
  InsufficientFundsError,
} from '../../services/ExpenseService';
import type { AccountType } from '../../types/models';
import { AmountKeypad } from './components/AmountKeypad';
import { ConceptAutocomplete } from './components/ConceptAutocomplete';
import { PaymentMethodToggle } from './components/PaymentMethodToggle';

type Stage = 'concept' | 'amount';

export function QuickExpenseScreen(): React.JSX.Element {
  useDoubleBackToExit(true);
  const { colors } = useTheme();
  const { accounts, refresh: refreshAccounts } = useAccounts();
  const { refresh: refreshToday } = useTodayExpenses();

  const [stage, setStage] = useState<Stage>('concept');
  const [amountText, setAmountText] = useState('');
  const [concepto, setConcepto] = useState('');
  const [cuentaTipo, setCuentaTipo] = useState<AccountType>('EFECTIVO');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const monto = useMemo(() => parseAmount(amountText), [amountText]);
  const currentSaldo =
    accounts.find((a) => a.tipo === cuentaTipo)?.saldo ?? 0;
  const canSubmit = monto > 0 && concepto.trim().length > 0 && !isSubmitting;

  function handleSelectCatalogItem(montoSugerido: number) {
    setAmountText(montoSugerido.toFixed(2));
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await ExpenseService.addExpense({
        monto,
        concepto: concepto.trim(),
        cuentaTipo,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAmountText('');
      setConcepto('');
      setStage('concept');
      await Promise.all([refreshAccounts(), refreshToday()]);
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const message =
        err instanceof InsufficientFundsError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'No se pudo registrar el gasto';
      Alert.alert('Error', message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['left', 'right']}>
      <Header title="Nuevo gasto" />
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.amountWrap}>
            <Text style={[s.amountLabel, { color: colors.textSecondary }]}>Monto</Text>
            <Text style={[s.amountDisplay, { color: colors.textPrimary }]}>
              {formatCurrency(monto)}
            </Text>
            <Text style={[s.saldoLabel, { color: colors.textMuted }]}>
              Saldo {ACCOUNT_SHORT_LABELS[cuentaTipo]}: {formatCurrency(currentSaldo)}
            </Text>
          </View>

          <PaymentMethodToggle
            value={cuentaTipo}
            onChange={setCuentaTipo}
            disabled={isSubmitting}
          />

          {stage === 'concept' ? (
            <View style={s.conceptBlock}>
              <ConceptAutocomplete
                value={concepto}
                onChange={setConcepto}
                onCommit={() => {
                  if (concepto.trim().length > 0) setStage('amount');
                }}
                onSelectCatalogItem={handleSelectCatalogItem}
              />
            </View>
          ) : (
            <AmountKeypad value={amountText} onChange={setAmountText} />
          )}

          {stage === 'concept' ? (
            <Pressable
              onPress={() => setStage('amount')}
              disabled={concepto.trim().length === 0}
              style={({ pressed }) => [
                s.secondaryButton,
                { backgroundColor: colors.surfaceAlt },
                concepto.trim().length === 0 && s.buttonDisabled,
                pressed && s.buttonPressed,
              ]}
            >
              <Text style={[s.secondaryButtonText, { color: colors.textPrimary }]}>
                {concepto.trim().length > 0
                  ? 'Siguiente: monto'
                  : 'Escribe o elige un concepto'}
              </Text>
            </Pressable>
          ) : (
            <View style={s.actionsRow}>
              <Pressable
                onPress={() => setStage('concept')}
                style={({ pressed }) => [
                  s.secondaryButton,
                  s.secondaryButtonFlex,
                  { backgroundColor: colors.surfaceAlt },
                  pressed && s.buttonPressed,
                ]}
              >
                <Text style={[s.secondaryButtonText, { color: colors.textPrimary }]}>Volver</Text>
              </Pressable>
              <Pressable
                onPress={() => void handleSubmit()}
                disabled={!canSubmit}
                style={({ pressed }) => [
                  s.primaryButton,
                  s.primaryButtonFlex,
                  { backgroundColor: colors.accent },
                  !canSubmit && s.buttonDisabled,
                  pressed && canSubmit && s.buttonPressed,
                ]}
              >
                <Text style={[s.primaryButtonText, { color: colors.chipActiveText }]}>
                  {isSubmitting ? 'Guardando…' : 'Registrar'}
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  amountWrap: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  amountLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  amountDisplay: {
    ...typography.display,
    marginTop: spacing.sm,
  },
  saldoLabel: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  conceptBlock: {
    gap: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  primaryButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  primaryButtonFlex: { flex: 1 },
  primaryButtonText: {
    ...typography.button,
  },
  secondaryButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  secondaryButtonFlex: { flex: 1 },
  secondaryButtonText: {
    ...typography.button,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
