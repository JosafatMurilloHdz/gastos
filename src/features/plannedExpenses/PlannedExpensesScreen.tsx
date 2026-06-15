import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { PeriodSelector } from '../../components/PeriodSelector';
import { DateNavigator } from '../../components/DateNavigator';
import { PlanSummaryCard } from '../../components/PlanSummaryCard';
import { useRecurringPlans } from '../../hooks/useRecurringPlans';
import { usePlannedVsActual } from '../../hooks/usePlannedVsActual';
import { PlanningService } from '../../services/PlanningService';
import { colors, radii, spacing, typography } from '../../theme';
import {
  PlanPeriod,
  getRangeForPlanPeriod,
  formatPlanPeriodLabel,
  navigatePlanPeriod,
  getTodayISO,
  isDateInRange,
} from '../../utils/date';
import { formatCurrency } from '../../utils/currency';
import { DayComparisonCard } from './components/DayComparisonCard';
import { RecurringPlanForm } from './components/RecurringPlanForm';
import type { PlanRecurrente, RootTabParamList } from '../../types/models';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Plan'>;

const PLAN_PERIODS: ReadonlyArray<{ key: PlanPeriod; label: string }> = [
  { key: 'day', label: 'Día' },
  { key: 'week', label: 'Semana' },
  { key: 'weekdays', label: 'Laborales' },
  { key: 'weekend', label: 'Fin sem' },
];

const DAY_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export function PlannedExpensesScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const [period, setPeriod] = useState<PlanPeriod>('week');
  const [refDate, setRefDate] = useState<string>(getTodayISO());
  const [formMode, setFormMode] = useState<'closed' | 'add' | 'edit'>('closed');
  const [editingId, setEditingId] = useState<string | null>(null);

  const range = React.useMemo(
    () => getRangeForPlanPeriod(period, refDate),
    [period, refDate],
  );
  const label = React.useMemo(
    () => formatPlanPeriodLabel(period, refDate),
    [period, refDate],
  );
  const isCurrentPeriod = React.useMemo(
    () => isDateInRange(getTodayISO(), range),
    [range],
  );

  const { data, isLoading } = usePlannedVsActual(range.inicio, range.fin);
  const { plans, refresh: refreshPlans } = useRecurringPlans();

  function handlePrev() {
    setRefDate((d) => navigatePlanPeriod(period, d, -1));
  }
  function handleNext() {
    setRefDate((d) => navigatePlanPeriod(period, d, 1));
  }
  function handleToday() {
    setRefDate(getTodayISO());
  }

  function openAdd() {
    setFormMode('add');
    setEditingId(null);
  }
  function openEdit(plan: PlanRecurrente) {
    setFormMode('edit');
    setEditingId(plan.id);
  }
  function closeForm() {
    setFormMode('closed');
    setEditingId(null);
  }

  async function handleSave(data: { concepto: string; monto: number; diasSemana: number[] }) {
    try {
      if (formMode === 'edit' && editingId) {
        await PlanningService.updateRecurringPlan(editingId, {
          concepto: data.concepto,
          montoPrevisto: data.monto,
          diasSemana: data.diasSemana,
        });
      } else {
        await PlanningService.createRecurringPlan({
          concepto: data.concepto,
          montoPrevisto: data.monto,
          diasSemana: data.diasSemana,
        });
      }
      await refreshPlans();
      closeForm();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  function handleDelete() {
    if (!editingId) return;
    Alert.alert(
      'Eliminar plan',
      '¿Eliminar este plan recurrente? Los días ya planeados se quitarán del comparativo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await PlanningService.removeRecurringPlan(editingId);
              await refreshPlans();
              closeForm();
            } catch (err) {
              Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo eliminar');
            }
          },
        },
      ],
    );
  }

  const editingPlan =
    formMode === 'edit' && editingId
      ? plans.find((p) => p.id === editingId) ?? null
      : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Plan"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <PeriodSelector
          value={period}
          options={PLAN_PERIODS}
          onChange={setPeriod}
        />
        <DateNavigator
          label={label}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          isCurrentPeriod={isCurrentPeriod}
        />

        {data ? (
          <PlanSummaryCard
            totalPlaneado={data.totalPlaneado}
            totalReal={data.totalReal}
            totalDelta={data.totalDelta}
            dayCount={data.days.length}
          />
        ) : null}

        <View style={styles.divider}>
          <Text style={styles.dividerText}>Detalle por día</Text>
        </View>

        {isLoading ? (
          <Text style={styles.empty}>Cargando…</Text>
        ) : !data || data.days.length === 0 ? (
          <Text style={styles.empty}>
            No hay días en este período. Crea un plan recurrente abajo.
          </Text>
        ) : (
          data.days.map((day) => (
            <DayComparisonCard key={day.fecha} day={day} />
          ))
        )}

        <View style={styles.divider}>
          <Text style={styles.dividerText}>Planes recurrentes</Text>
        </View>

        {formMode === 'closed' ? (
          <Pressable
            onPress={openAdd}
            style={({ pressed }) => [
              styles.addPlanButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.addPlanButtonText}>+ Agregar plan recurrente</Text>
          </Pressable>
        ) : (
          <RecurringPlanForm
            isEditing={formMode === 'edit'}
            initialConcepto={editingPlan?.concepto}
            initialMonto={editingPlan?.montoPrevisto}
            initialDias={editingPlan?.diasSemana}
            onSave={handleSave}
            onDelete={formMode === 'edit' ? handleDelete : undefined}
            onCancel={closeForm}
          />
        )}

        {plans.length === 0 ? (
          <Text style={styles.empty}>
            Aún no tienes planes. Ejemplo: "Camión ida" $24 Lun-Vie.
          </Text>
        ) : (
          plans.map((plan) => {
            const isExpanded = formMode === 'edit' && editingId === plan.id;
            return (
              <Pressable
                key={plan.id}
                onPress={() => (isExpanded ? closeForm() : openEdit(plan))}
                style={({ pressed }) => [
                  styles.planCard,
                  isExpanded && styles.planCardActive,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.planHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.planNombre}>{plan.concepto}</Text>
                    <View style={styles.planDaysRow}>
                      {plan.diasSemana.map((d) => (
                        <View
                          key={d}
                          style={[
                            styles.planDayChip,
                            plan.diasSemana.includes(d) && styles.planDayChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.planDayText,
                              plan.diasSemana.includes(d) && styles.planDayTextActive,
                            ]}
                          >
                            {DAY_SHORT[d]}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <Text style={styles.planMonto}>
                    {formatCurrency(plan.montoPrevisto)}
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}

        {plans.length > 0 ? (
          <Text style={styles.footerHint}>
            Toca un plan para editarlo o eliminarlo.
          </Text>
        ) : null}

        <Text style={styles.spacer} />
      </ScrollView>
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
  divider: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  addPlanButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  addPlanButtonText: {
    ...typography.button,
    color: colors.chipActiveText,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  planCardActive: {
    borderColor: colors.accent,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  planNombre: {
    ...typography.body,
    color: colors.textPrimary,
    textTransform: 'capitalize',
    fontWeight: '700',
  },
  planDaysRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: spacing.xs,
  },
  planDayChip: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayChipActive: {
    backgroundColor: colors.accent,
  },
  planDayText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  planDayTextActive: {
    color: colors.chipActiveText,
  },
  planMonto: {
    ...typography.body,
    color: colors.accent,
    fontWeight: '700',
  },
  pressed: { opacity: 0.7 },
  footerHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  spacer: { height: spacing.xl },
});
