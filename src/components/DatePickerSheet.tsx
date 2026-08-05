import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { MonthCalendar } from './MonthCalendar';
import {
  formatDateLong,
  getMonthGrid,
  getTodayISO,
  parseISO,
} from '../utils/date';
import { useMonthCalendar } from '../hooks/useMonthCalendar';

interface DatePickerState {
  year: number;
  month: number;
  grid: ReturnType<typeof getMonthGrid>;
}

function stateFromDate(dateISO: string): DatePickerState {
  const d = parseISO(dateISO);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    grid: getMonthGrid(d.getFullYear(), d.getMonth()),
  };
}

export interface DatePickerSheetProps {
  visible: boolean;
  initialDate: string;
  selectedDate: string;
  onClose: () => void;
  onSelectDate: (dateISO: string) => void;
  /**
   * Si `true`, el calendar muestra el heatmap de gastos del mes
   * (`dailyTotals` + `maxTotal`). Default `false` (modo "selector
   * simple"). Solo `HistoryScreen` lo usa en el modal de selección
   * de fecha, donde el heatmap ayuda a la navegación.
   */
  showHeatmap?: boolean;
}

/**
 * MEJ-021: Modal compartido para seleccionar una fecha. Centraliza
 * el shell (Modal + Pressable backdrop + Pressable sheet +
 * MonthCalendar + botón "Cerrar") y el state interno (year, month,
 * grid, handlers de prev/next).
 *
 * Antes, 3 screens (`QuickExpenseScreen`, `EditExpenseSheet`,
 * `HistoryScreen`) implementaban ~70 líneas idénticas cada una
 * del mismo Modal + MonthCalendar + close button + estado de
 * navegación del mes.
 *
 * El componente encapsula toda la lógica de UI y state. La API
 * externa es mínima: `visible`, `initialDate`, `selectedDate`,
 * `onClose`, `onSelectDate`. El `showHeatmap` es opcional
 * (default `false`).
 */
export function DatePickerSheet({
  visible,
  initialDate,
  selectedDate,
  onClose,
  onSelectDate,
  showHeatmap = false,
}: DatePickerSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const [state, setState] = useState<DatePickerState>(() => stateFromDate(initialDate));
  
  const { dailyTotals, maxTotal } = useMonthCalendar(
    state.year,
    state.month,
    showHeatmap ? undefined : []
  );

  // Re-sincronizar el state cuando cambia la fecha inicial (ej.
  // el padre la cambia via prop o se reabre el sheet con otro día).
  useEffect(() => {
    setState(stateFromDate(initialDate));
  }, [initialDate]);

  const handlePrev = () => {
    setState((s) => {
      const d = new Date(s.year, s.month - 1, 1);
      return stateFromDate(d.toISOString().slice(0, 10));
    });
  };

  const handleNext = () => {
    setState((s) => {
      const d = new Date(s.year, s.month + 1, 1);
      return stateFromDate(d.toISOString().slice(0, 10));
    });
  };

  const handleSelectDay = (dateISO: string) => {
    onSelectDate(dateISO);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
      >
        <Pressable
          style={[styles.sheet, { backgroundColor: colors.surface }]}
          onPress={(e) => e.stopPropagation()}
        >
          <MonthCalendar
            year={state.year}
            month={state.month}
            grid={state.grid}
            dailyTotals={dailyTotals}
            maxTotal={maxTotal}
            selectedDateISO={selectedDate}
            onPrevMonth={handlePrev}
            onNextMonth={handleNext}
            onSelectDay={handleSelectDay}
          />
          <Text style={[styles.headerLabel, { color: colors.textMuted }]}>
            {formatDateLong(selectedDate || getTodayISO())}
          </Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cerrar selector de fecha"
            style={({ pressed }) => [
              styles.closeButton,
              { backgroundColor: colors.surfaceAlt },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.closeText, { color: colors.textPrimary }]}>Cerrar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheet: {
    margin: spacing.lg,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.md,
  },
  headerLabel: {
    ...typography.body,
    fontWeight: '700',
    textAlign: 'center',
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
