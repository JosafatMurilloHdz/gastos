import React, { useEffect, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme, radii, spacing, typography } from '../theme';
import { useSheetSpring } from '../hooks/useSheetSpring';
import { AccountService } from '../services/AccountService';
import { InsufficientFundsError } from '../services/ExpenseService';
import { formatCurrency, parseAmount } from '../utils/currency';
import { formatDateLong, getTodayISO } from '../utils/date';
import { ACCOUNT_SHORT_LABELS } from '../constants';
import type { AccountType, Transfer } from '../types/models';
import { PaymentMethodToggle } from '../features/quickExpense/components/PaymentMethodToggle';
import { AmountKeypad } from '../features/quickExpense/components/AmountKeypad';
import { MonthCalendar } from './MonthCalendar';
import { getMonthGrid, parseISO, type MonthCell } from '../utils/date';

export interface EditTransferSheetProps {
  visible: boolean;
  transfer: Transfer | null;
  onClose: () => void;
  onSaved: () => void;
  onDeleted?: () => void;
}

type DatePickerState = { year: number; month: number; grid: MonthCell[] };

function buildPickerStateForDate(fechaISO: string): DatePickerState {
  const d = parseISO(fechaISO);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    grid: getMonthGrid(d.getFullYear(), d.getMonth()),
  };
}

export function EditTransferSheet({
  visible,
  transfer,
  onClose,
  onSaved,
  onDeleted,
}: EditTransferSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const { translateY } = useSheetSpring(visible);

  const [concepto, setConcepto] = useState('');
  const [amountText, setAmountText] = useState('');
  const [origenTipo, setOrigenTipo] = useState<AccountType>('EFECTIVO');
  const [destinoTipo, setDestinoTipo] = useState<AccountType>('EFECTIVO');
  const [fecha, setFecha] = useState<string>(getTodayISO());
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerState, setDatePickerState] = useState<DatePickerState | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && transfer) {
      setConcepto(transfer.concepto ?? '');
      setAmountText(transfer.monto.toFixed(2));
      setOrigenTipo(transfer.origenTipo);
      setDestinoTipo(transfer.destinoTipo);
      setFecha(transfer.fecha);
      setShowDatePicker(false);
    }
  }, [visible, transfer]);

  useEffect(() => {
    if (!visible) {
      setError(null);
      setShowDatePicker(false);
      setIsDeleting(false);
    }
  }, [visible]);

  function openDatePicker() {
    setDatePickerState(buildPickerStateForDate(fecha));
    setShowDatePicker(true);
  }

  function handlePrevMonth() {
    setDatePickerState((s) => {
      if (!s) return s;
      const d = new Date(s.year, s.month - 1, 1);
      return { year: d.getFullYear(), month: d.getMonth(), grid: getMonthGrid(d.getFullYear(), d.getMonth()) };
    });
  }

  function handleNextMonth() {
    setDatePickerState((s) => {
      if (!s) return s;
      const d = new Date(s.year, s.month + 1, 1);
      return { year: d.getFullYear(), month: d.getMonth(), grid: getMonthGrid(d.getFullYear(), d.getMonth()) };
    });
  }

  function handleSelectDay(dateISO: string) {
    setFecha(dateISO);
    setShowDatePicker(false);
  }

  async function handleSave() {
    if (!transfer) return;
    if (origenTipo === destinoTipo) {
      setError('La cuenta de origen y destino deben ser diferentes');
      return;
    }
    const monto = parseAmount(amountText);
    if (!Number.isFinite(monto) || monto <= 0) {
      setError('Ingresa un monto mayor a 0');
      return;
    }
    const conceptoTrim = concepto.trim();
    setIsSubmitting(true);
    setError(null);
    try {
      await AccountService.updateTransfer(transfer.id, {
        monto,
        concepto: conceptoTrim.length > 0 ? conceptoTrim : null,
        origenTipo,
        destinoTipo,
        fecha,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onSaved();
      onClose();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      const message = err instanceof InsufficientFundsError ? err.message : (err instanceof Error ? err.message : 'No se pudo guardar');
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDeletePress() {
    if (!transfer) return;
    if (isDeleting) return;
    Alert.alert(
      'Eliminar traspaso',
      `Se eliminará el traspaso de ${formatCurrency(transfer.monto)} y se revertirán los saldos de ${ACCOUNT_SHORT_LABELS[transfer.origenTipo]} y ${ACCOUNT_SHORT_LABELS[transfer.destinoTipo]}. Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => void handleDeleteConfirm() },
      ],
    );
  }

  async function handleDeleteConfirm() {
    if (!transfer) return;
    setIsDeleting(true);
    setError(null);
    try {
      await AccountService.deleteTransfer(transfer.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onDeleted?.();
      onClose();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el traspaso');
      setIsDeleting(false);
    }
  }

  if (!transfer) return <View />;

  const monto = parseAmount(amountText);
  const canSubmit = monto > 0 && origenTipo !== destinoTipo && !isSubmitting;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[s.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar modal" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.keyboardAvoidingView} pointerEvents="box-none">
        <Animated.View style={[s.sheet, { backgroundColor: colors.bg, transform: [{ translateY }] }]}>
          <View style={s.dragHandleWrap}>
            <View style={[s.dragHandle, { backgroundColor: colors.border }]} />
          </View>
          <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[s.title, { color: colors.textPrimary }]}>Editar traspaso</Text>
            {error ? <Text style={[s.error, { color: colors.danger }]}>{error}</Text> : null}
            
            <View style={s.section}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Monto</Text>
              <AmountKeypad value={amountText} onChange={setAmountText} />
            </View>
            
            <View style={s.section}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Concepto (Opcional)</Text>
              <TextInput style={[s.input, { backgroundColor: colors.inputBg, color: colors.textPrimary }]} value={concepto} onChangeText={setConcepto} placeholder="Opcional" placeholderTextColor={colors.textMuted} autoCapitalize="sentences" />
            </View>

            <View style={s.section}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Cuenta origen</Text>
              <PaymentMethodToggle value={origenTipo} onChange={setOrigenTipo} />
            </View>

            <View style={s.section}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Cuenta destino</Text>
              <PaymentMethodToggle value={destinoTipo} onChange={setDestinoTipo} />
            </View>

            <View style={s.section}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Fecha</Text>
              <Pressable style={({ pressed }) => [s.dateBtn, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && s.pressed]} onPress={openDatePicker}>
                <Text style={[s.dateBtnText, { color: colors.textPrimary }]}>{formatDateLong(fecha)}</Text>
              </Pressable>
            </View>

            <View style={[s.divider, { borderTopColor: colors.border }]} />

            <View style={s.dangerZone}>
              <Pressable onPress={handleDeletePress} style={({ pressed }) => [s.deleteBtn, { borderColor: colors.danger }, pressed && s.pressed]} accessibilityRole="button">
                <Text style={[s.deleteBtnText, { color: colors.danger }]}>Eliminar traspaso</Text>
              </Pressable>
            </View>
          </ScrollView>

          <View style={[s.footer, { borderTopColor: colors.border, backgroundColor: colors.bg }]}>
            <Pressable onPress={onClose} style={({ pressed }) => [s.footerBtn, s.cancelBtn, pressed && s.pressed]} accessibilityRole="button">
              <Text style={[s.cancelBtnText, { color: colors.textSecondary }]}>Cancelar</Text>
            </Pressable>
            <Pressable onPress={() => void handleSave()} disabled={!canSubmit} style={({ pressed }) => [s.footerBtn, s.saveBtn, { backgroundColor: colors.accent }, pressed && s.pressed, !canSubmit && s.btnDisabled]} accessibilityRole="button" accessibilityState={{ disabled: !canSubmit }}>
              <Text style={[s.saveBtnText, { color: colors.chipActiveText }]}>{isSubmitting ? 'Guardando...' : 'Guardar'}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>

      {showDatePicker && datePickerState && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setShowDatePicker(false)}>
          <Pressable style={[s.backdrop, { backgroundColor: colors.overlay }]} onPress={() => setShowDatePicker(false)} />
          <View style={s.calendarModalContainer}>
            <View style={[s.calendarModalContent, { backgroundColor: colors.surface }]}>
              <MonthCalendar
                year={datePickerState.year}
                month={datePickerState.month}
                grid={datePickerState.grid}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                selectedDateISO={fecha}
                onSelectDay={handleSelectDay}
                dailyTotals={new Map()}
                maxTotal={0}
              />
            </View>
          </View>
        </Modal>
      )}
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill },
  keyboardAvoidingView: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, minHeight: '80%', maxHeight: '90%' },
  dragHandleWrap: { paddingVertical: spacing.md, alignItems: 'center' },
  dragHandle: { width: 40, height: 4, borderRadius: 2 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
  title: { ...typography.h1, marginBottom: spacing.lg },
  error: { ...typography.caption, fontWeight: '600', marginBottom: spacing.md, padding: spacing.sm, backgroundColor: '#FF3B3015', borderRadius: radii.md },
  section: { marginBottom: spacing.xl },
  label: { ...typography.caption, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { ...typography.body, borderRadius: radii.md, padding: spacing.md, minHeight: 48 },
  dateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderRadius: radii.md, borderWidth: 1 },
  dateBtnText: { ...typography.body, fontWeight: '500' },
  pressed: { opacity: 0.7 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginVertical: spacing.lg },
  dangerZone: { paddingBottom: spacing.xxl },
  deleteBtn: { padding: spacing.md, borderRadius: radii.md, borderWidth: 1, alignItems: 'center' },
  deleteBtnText: { ...typography.body, fontWeight: '600' },
  footer: { flexDirection: 'row', padding: spacing.md, paddingBottom: spacing.xxl, borderTopWidth: StyleSheet.hairlineWidth },
  footerBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { marginRight: spacing.sm, backgroundColor: 'transparent' },
  cancelBtnText: { ...typography.button, fontWeight: '600' },
  saveBtn: { marginLeft: spacing.sm },
  saveBtnText: { ...typography.button },
  btnDisabled: { opacity: 0.5 },
  calendarModalContainer: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  calendarModalContent: { borderRadius: radii.xl, padding: spacing.lg, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 },
});
