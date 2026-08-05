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
import { ExpenseService, InsufficientFundsError } from '../services/ExpenseService';
import { formatCurrency, parseAmount } from '../utils/currency';
import { formatDateLong, getTodayISO } from '../utils/date';
import { ACCOUNT_SHORT_LABELS } from '../constants';
import type { AccountType, RealExpense } from '../types/models';
import { PaymentMethodToggle } from '../features/quickExpense/components/PaymentMethodToggle';
import { AmountKeypad } from '../features/quickExpense/components/AmountKeypad';
import { CategorySelector } from './CategorySelector';
import { MonthCalendar } from './MonthCalendar';
import {
  getMonthGrid,
  parseISO,
  type MonthCell,
} from '../utils/date';

export interface EditExpenseSheetProps {
  visible: boolean;
  expense: RealExpense | null;
  onClose: () => void;
  onSaved: (updated: RealExpense) => void;
  /**
   * Callback invocado tras eliminar el gasto. Se llama DESPUÉS de cerrar
   * el sheet y de ejecutar la transacción inversa en `ExpenseService.deleteExpense`
   * (que devuelve el monto a la cuenta original).
   */
  onDeleted?: (deleted: RealExpense) => void;
}

type DatePickerState = { year: number; month: number; grid: MonthCell[] };

function buildPickerStateForDate(fechaISO: string): DatePickerState {
  const d = parseISO(fechaISO);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    grid: getMonthGrid(d.getFullYear(), d.getMonth()),
  };
}export function EditExpenseSheet({
  visible,
  expense,
  onClose,
  onSaved,
  onDeleted,
}: EditExpenseSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const { translateY } = useSheetSpring(visible);

  const [concepto, setConcepto] = useState('');
  const [amountText, setAmountText] = useState('');
  const [cuentaTipo, setCuentaTipo] = useState<AccountType>('EFECTIVO');
  const [fecha, setFecha] = useState<string>(getTodayISO());
  const [notas, setNotas] = useState<string>('');
  const [categoria, setCategoria] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerState, setDatePickerState] = useState<DatePickerState | null>(null);
  const [showNotas, setShowNotas] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // UX1-013: separar en dos `useEffect` con responsabilidades
  // distintas:
  //
  // 1) "load on open" — cuando el sheet pasa a visible con un
  //    `expense`, carga los valores del expense en el state local.
  //    Al cambiar `expense` (tap en otro item de la lista), se
  //    vuelve a cargar.
  // 2) "reset on close" — cuando el sheet se cierra, limpia el
  //    error y los flags de submit/delete. Así, si el próximo
  //    open viene de otro expense, el sheet arranca limpio.
  //
  // Antes: ambos comportamientos estaban acoplados en un solo
  // useEffect deps `[visible, expense]`. La separación hace la
  // intención explícita y robusta a cambios futuros.
  useEffect(() => {
    if (visible && expense) {
      setConcepto(expense.concepto);
      setAmountText(expense.monto.toFixed(2));
      setCuentaTipo(expense.cuentaTipo);
      setFecha(expense.fecha);
      setNotas(expense.notas ?? '');
      setCategoria(expense.categoria ?? null);
      setShowNotas(Boolean(expense.notas && expense.notas.length > 0));
      setShowDatePicker(false);
    }
  }, [visible, expense]);

  useEffect(() => {
    if (!visible) {
      // Reset al cerrar: si el sheet vuelve a abrirse con el
      // mismo u otro expense, no mostrará un error de la sesión
      // anterior. `showDatePicker` y `isDeleting` también se
      // resetean por si quedó un state a medias.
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
      return {
        year: d.getFullYear(),
        month: d.getMonth(),
        grid: getMonthGrid(d.getFullYear(), d.getMonth()),
      };
    });
  }

  function handleNextMonth() {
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

  function handleSelectDay(dateISO: string) {
    setFecha(dateISO);
    setShowDatePicker(false);
  }

  async function handleSave() {
    if (!expense) return;
    const monto = parseAmount(amountText);
    if (!Number.isFinite(monto) || monto <= 0) {
      setError('Ingresa un monto mayor a 0');
      return;
    }
    const conceptoTrim = concepto.trim();
    if (conceptoTrim.length === 0) {
      setError('El concepto es obligatorio');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const updated = await ExpenseService.updateExpense(expense.id, {
        monto,
        concepto: conceptoTrim,
        cuentaTipo,
        fecha,
        notas: notas.trim().length > 0 ? notas.trim() : null,
        categoria,
      });
      if (!updated) {
        setError('No se encontró el gasto');
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onSaved(updated);
      onClose();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      const message =
        err instanceof InsufficientFundsError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'No se pudo guardar el gasto';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDeletePress() {
    if (!expense) return;
    if (isDeleting) return;
    // Confirmación nativa: el Alert bloquea el JS thread mientras está
    // visible, evitando dobles taps o un delete accidental. Mostramos el
    // monto y la cuenta para que el usuario confirme con contexto.
    Alert.alert(
      'Eliminar gasto',
      `Se eliminará "${expense.concepto}" por ${formatCurrency(expense.monto)} y se devolverá el monto a ${ACCOUNT_SHORT_LABELS[expense.cuentaTipo]}. Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => void handleDeleteConfirm(),
        },
      ],
    );
  }

  async function handleDeleteConfirm() {
    if (!expense) return;
    setIsDeleting(true);
    setError(null);
    try {
      const deleted = await ExpenseService.deleteExpense(expense.id);
      if (!deleted) {
        setError('No se encontró el gasto');
        setIsDeleting(false);
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      // Avisar al padre ANTES de cerrar, para que la UI se refresque
      // (la lista de movimientos se invalida vía `notifyDataChanged` que
      // `ExpenseService.deleteExpense` ya disparó internamente).
      onDeleted?.(deleted);
      onClose();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el gasto');
      setIsDeleting(false);
    }
  }

  if (!expense) {
    return <View />;
  }

  const monto = parseAmount(amountText);
  const canSubmit = monto > 0 && concepto.trim().length > 0 && !isSubmitting;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[s.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          // UX-fix 2026-06-26: antes `behavior=undefined` en Android
          // deshabilitaba el ajuste del teclado. `height` reduce el
          // alto del contenedor padre, forzando a los inputs a
          // reorganizarse.
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={s.flex}
        >
          <Animated.View style={{ transform: [{ translateY }] }}>
            <Pressable
              style={[s.sheet, { backgroundColor: colors.surface }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[s.handle, { backgroundColor: colors.border }]} />
              <ScrollView
                contentContainerStyle={s.scroll}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                automaticallyAdjustKeyboardInsets
                contentInsetAdjustmentBehavior="automatic"
              >
                <Text style={[s.title, { color: colors.textPrimary }]}>
                  Editar gasto
                </Text>

                <Pressable
                  onPress={openDatePicker}
                  accessibilityRole="button"
                  accessibilityLabel={`Cambiar fecha, actualmente ${formatDateLong(fecha)}`}
                  style={({ pressed }) => [
                    s.dateChip,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    pressed && s.pressed,
                  ]}
                >
                  <Text style={[s.dateChipText, { color: colors.textPrimary }]}>
                    {formatDateLong(fecha)}
                  </Text>
                  <Text style={[s.dateChipHint, { color: colors.textMuted }]}>
                    Tocar para cambiar
                  </Text>
                </Pressable>

                <View style={s.field}>
                  <Text style={[s.label, { color: colors.textSecondary }]}>Concepto</Text>
                  <TextInput
                    value={concepto}
                    onChangeText={setConcepto}
                    placeholder="Concepto"
                    placeholderTextColor={colors.textMuted}
                    style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
                    autoFocus
                  />
                </View>

                <View style={s.field}>
                  <Text style={[s.label, { color: colors.textSecondary }]}>Método de pago</Text>
                  <PaymentMethodToggle
                    value={cuentaTipo}
                    onChange={setCuentaTipo}
                    disabled={isSubmitting}
                  />
                  <Text style={[s.balanceHint, { color: colors.textMuted }]}>
                    {`Saldo ${ACCOUNT_SHORT_LABELS[cuentaTipo]} actual`}
                  </Text>
                </View>

                <View style={s.field}>
                  <Text style={[s.label, { color: colors.textSecondary }]}>Monto</Text>
                  <Text style={[s.amountDisplay, { color: colors.textPrimary }]}>
                    {formatCurrency(monto)}
                  </Text>
                  <AmountKeypad value={amountText} onChange={setAmountText} />
                </View>

                <CategorySelector
                  value={categoria}
                  onChange={setCategoria}
                  disabled={isSubmitting}
                />

                <Pressable
                  onPress={() => setShowNotas((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={showNotas ? 'Ocultar notas' : 'Agregar notas'}
                  style={({ pressed }) => [s.toggleRow, pressed && s.pressed]}
                >
                  <Text style={[s.toggleText, { color: colors.accent }]}>
                    {showNotas ? '− Ocultar notas' : '+ Agregar notas'}
                  </Text>
                </Pressable>
                {showNotas ? (
                  <TextInput
                    value={notas}
                    onChangeText={setNotas}
                    placeholder="Notas opcionales"
                    placeholderTextColor={colors.textMuted}
                    multiline
                    style={[
                      s.notasInput,
                      { color: colors.textPrimary, backgroundColor: colors.inputBg, borderColor: colors.border },
                    ]}
                  />
                ) : null}

                {error ? (
                  <Text style={[s.errorText, { color: colors.danger }]}>{error}</Text>
                ) : null}

                <View style={s.actions}>
                  <Pressable
                    onPress={onClose}
                    disabled={isSubmitting || isDeleting}
                    accessibilityRole="button"
                    accessibilityLabel="Cancelar"
                    style={({ pressed }) => [
                      s.cancelButton,
                      { backgroundColor: colors.surfaceAlt },
                      pressed && s.pressed,
                    ]}
                  >
                    <Text style={[s.cancelText, { color: colors.textPrimary }]}>
                      Cancelar
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void handleSave()}
                    disabled={!canSubmit || isDeleting}
                    accessibilityRole="button"
                    accessibilityLabel="Guardar cambios"
                    accessibilityState={{ disabled: !canSubmit || isDeleting }}
                    style={({ pressed }) => [
                      s.saveButton,
                      { backgroundColor: colors.accent },
                      pressed && s.pressed,
                      (!canSubmit || isDeleting) && s.disabled,
                    ]}
                  >
                    <Text style={[s.saveText, { color: colors.chipActiveText }]}>
                      {isSubmitting ? 'Guardando…' : 'Guardar'}
                    </Text>
                  </Pressable>
                </View>

                <View style={s.dangerZone}>
                  <Pressable
                    onPress={handleDeletePress}
                    disabled={isSubmitting || isDeleting}
                    accessibilityRole="button"
                    accessibilityLabel="Eliminar gasto"
                    accessibilityHint="Elimina este gasto y devuelve el monto a la cuenta original"
                    style={({ pressed }) => [
                      s.deleteButton,
                      { borderColor: colors.danger },
                      pressed && s.pressed,
                      (isSubmitting || isDeleting) && s.disabled,
                    ]}
                  >
                    <Text style={[s.deleteText, { color: colors.danger }]}>
                      Eliminar gasto
                    </Text>
                  </Pressable>
                  <Text style={[s.deleteHint, { color: colors.textMuted }]}>
                    Se devolverán {formatCurrency(expense.monto)} a {ACCOUNT_SHORT_LABELS[expense.cuentaTipo]}
                  </Text>
                </View>
              </ScrollView>
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </Pressable>

      {showDatePicker && datePickerState ? (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable
            style={[s.backdrop, { backgroundColor: colors.overlay }]}
            onPress={() => setShowDatePicker(false)}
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
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onSelectDay={handleSelectDay}
              />
              <Pressable
                onPress={() => setShowDatePicker(false)}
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
    </Modal>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1 },
  sheet: {
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    maxHeight: '95%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.sm,
  },
  scroll: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  title: {
    ...typography.title,
    textAlign: 'center',
  },
  dateChip: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: spacing.xs,
  },
  dateChipText: {
    ...typography.body,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  dateChipHint: {
    ...typography.caption,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  input: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  balanceHint: {
    ...typography.caption,
  },
  amountDisplay: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    textAlign: 'center',
    marginVertical: spacing.sm,
  },
  toggleRow: {
    paddingVertical: spacing.sm,
  },
  toggleText: {
    ...typography.button,
  },
  notasInput: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    ...typography.caption,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.button,
  },
  saveButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  saveText: {
    ...typography.button,
  },
  dangerZone: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
    alignItems: 'center',
    gap: spacing.xs,
  },
  deleteButton: {
    width: '100%',
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  deleteText: {
    ...typography.button,
  },
  deleteHint: {
    ...typography.caption,
    textAlign: 'center',
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  dateSheet: {
    margin: spacing.lg,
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
});
