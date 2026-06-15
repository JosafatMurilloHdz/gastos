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

import { colors, radii, spacing, typography } from '../../theme';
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
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <Header title="Nuevo gasto" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.amountWrap}>
            <Text style={styles.amountLabel}>Monto</Text>
            <Text style={styles.amountDisplay}>
              {formatCurrency(monto)}
            </Text>
            <Text style={styles.saldoLabel}>
              Saldo {ACCOUNT_SHORT_LABELS[cuentaTipo]}: {formatCurrency(currentSaldo)}
            </Text>
          </View>

          <PaymentMethodToggle
            value={cuentaTipo}
            onChange={setCuentaTipo}
            disabled={isSubmitting}
          />

          {stage === 'concept' ? (
            <View style={styles.conceptBlock}>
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
                styles.secondaryButton,
                concepto.trim().length === 0 && styles.buttonDisabled,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.secondaryButtonText}>
                {concepto.trim().length > 0
                  ? 'Siguiente: monto'
                  : 'Escribe o elige un concepto'}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.actionsRow}>
              <Pressable
                onPress={() => setStage('concept')}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  styles.secondaryButtonFlex,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Volver</Text>
              </Pressable>
              <Pressable
                onPress={() => void handleSubmit()}
                disabled={!canSubmit}
                style={({ pressed }) => [
                  styles.primaryButton,
                  styles.primaryButtonFlex,
                  !canSubmit && styles.buttonDisabled,
                  pressed && canSubmit && styles.buttonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.bg },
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
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountDisplay: {
    ...typography.display,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  saldoLabel: {
    ...typography.caption,
    color: colors.textMuted,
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
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  primaryButtonFlex: { flex: 1 },
  primaryButtonText: {
    ...typography.button,
    color: colors.chipActiveText,
  },
  secondaryButton: {
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  secondaryButtonFlex: { flex: 1 },
  secondaryButtonText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
