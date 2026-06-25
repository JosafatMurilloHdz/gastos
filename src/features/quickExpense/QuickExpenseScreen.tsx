import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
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
import { useDoubleBackToExit } from '../../hooks/useDoubleBackToExit';
import { Header } from '../../components/Header';
import { MonthCalendar } from '../../components/MonthCalendar';
import {
  ExpenseService,
  InsufficientFundsError,
} from '../../services/ExpenseService';
import type { AccountType } from '../../types/models';
import {
  formatDateLong,
  getMonthGrid,
  getTodayISO,
  isToday,
  parseISO,
  type MonthCell,
} from '../../utils/date';
import { AmountKeypad } from './components/AmountKeypad';
import { ConceptAutocomplete } from './components/ConceptAutocomplete';
import { PaymentMethodToggle } from './components/PaymentMethodToggle';

type Stage = 'concept' | 'amount';

interface DatePickerState {
  year: number;
  month: number;
  grid: MonthCell[];
}

function buildPickerState(fechaISO: string): DatePickerState {
  const d = parseISO(fechaISO);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    grid: getMonthGrid(d.getFullYear(), d.getMonth()),
  };
}

export function QuickExpenseScreen(): React.JSX.Element {
  useDoubleBackToExit(true);
  const { colors } = useTheme();
  const { accounts, refresh: refreshAccounts } = useAccounts();

  const [stage, setStage] = useState<Stage>('concept');
  const [amountText, setAmountText] = useState('');
  const [concepto, setConcepto] = useState('');
  const [cuentaTipo, setCuentaTipo] = useState<AccountType>('EFECTIVO');
  const [fecha, setFecha] = useState<string>(getTodayISO());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [datePickerState, setDatePickerState] = useState<DatePickerState | null>(
    null,
  );

  const monto = useMemo(() => parseAmount(amountText), [amountText]);
  const currentSaldo =
    accounts.find((a) => a.tipo === cuentaTipo)?.saldo ?? 0;
  const canSubmit = monto > 0 && concepto.trim().length > 0 && !isSubmitting;

  function handleSelectCatalogItem(montoSugerido: number) {
    setAmountText(montoSugerido.toFixed(2));
  }

  function openDatePicker() {
    setDatePickerState(buildPickerState(fecha));
    setDatePickerVisible(true);
  }

  function handleDatePrev() {
    setDatePickerState((s) => {
      if (!s) return s;
      const d = new Date(s.year, s.month - 1, 1);
      return {
        year: d.getFullYear(),
        month: d.getMonth(),
        grid: getMonthGrid(d.getFullYear(), d.getMonth()),
      };
    });
  }

  function handleDateNext() {
    setDatePickerState((s) => {
      if (!s) return s;
      const d = new Date(s.year, s.month + 1, 1);
      return {
        year: d.getFullYear(),
        month: d.getMonth(),
        grid: getMonthGrid(d.getFullYear(), d.getMonth()),
      };
    });
  }

  function handleDateSelect(dateISO: string) {
    setFecha(dateISO);
    setDatePickerVisible(false);
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await ExpenseService.addExpense({
        monto,
        concepto: concepto.trim(),
        cuentaTipo,
        fecha,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setAmountText('');
      setConcepto('');
      setStage('concept');
      setFecha(getTodayISO());
      await refreshAccounts();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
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

          <Pressable
            onPress={openDatePicker}
            accessibilityRole="button"
            accessibilityLabel={`Cambiar fecha, actualmente ${formatDateLong(fecha)}${isToday(fecha) ? ' (hoy)' : ''}`}
            style={({ pressed }) => [
              s.dateChip,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              pressed && s.pressed,
            ]}
          >
            <Text style={[s.dateChipText, { color: colors.textPrimary }]}>
              {isToday(fecha) ? `Hoy · ${formatDateLong(fecha)}` : formatDateLong(fecha)}
            </Text>
            <Text style={[s.dateChipHint, { color: colors.textMuted }]}>
              Tocar para cambiar
            </Text>
          </Pressable>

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

      {datePickerVisible && datePickerState ? (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setDatePickerVisible(false)}
        >
          <Pressable
            style={[s.dateBackdrop, { backgroundColor: colors.overlay }]}
            onPress={() => setDatePickerVisible(false)}
          >
            <Pressable
              style={[s.dateSheet, { backgroundColor: colors.surface }]}
              onPress={(e) => e.stopPropagation()}
            >
              <MonthCalendar
                year={datePickerState.year}
                month={datePickerState.month}
                grid={datePickerState.grid}
                dailyTotals={new Map()}
                maxTotal={0}
                selectedDateISO={fecha}
                onPrevMonth={handleDatePrev}
                onNextMonth={handleDateNext}
                onSelectDay={handleDateSelect}
              />
              <Pressable
                onPress={() => setDatePickerVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar selector de fecha"
                style={({ pressed }) => [
                  s.closeButton,
                  { backgroundColor: colors.surfaceAlt },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.closeText, { color: colors.textPrimary }]}>Cerrar</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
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
  dateChip: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 2,
  },
  dateChipText: {
    ...typography.body,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  dateChipHint: {
    ...typography.caption,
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
  dateBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  dateSheet: {
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.md,
  },
  closeButton: {
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  closeText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
});
