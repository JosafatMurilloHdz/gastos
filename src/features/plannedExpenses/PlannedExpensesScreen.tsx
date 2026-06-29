import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { PeriodSelector } from '../../components/PeriodSelector';
import { DateNavigator } from '../../components/DateNavigator';
import { PlanSummaryCard } from '../../components/PlanSummaryCard';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';
import { useRecurringPlans } from '../../hooks/useRecurringPlans';
import { usePlannedVsActual } from '../../hooks/usePlannedVsActual';
import { PlanningService } from '../../services/PlanningService';
import { useTheme, radii, spacing, typography } from '../../theme';
import {
  PlanPeriod,
  getRangeForPlanPeriod,
  formatPlanPeriodLabel,
  navigatePlanPeriod,
  getTodayISO,
  isDateInRange,
} from '../../utils/date';
import { formatCurrency } from '../../utils/currency';
import { DayComparisonCard } from '../../components/DayComparisonCard';
import { RecurringPlanForm } from './components/RecurringPlanForm';
import type { PlanRecurrente } from '../../types/models';
import type { RootTabParamList } from '../../navigation/types';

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
  const { colors } = useTheme();
  const [period, setPeriod] = useState<PlanPeriod>('week');
  const [refDate, setRefDate] = useState<string>(getTodayISO());
  const [formMode, setFormMode] = useState<'closed' | 'add' | 'edit'>('closed');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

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

  async function handleSave(formData: { concepto: string; monto: number; diasSemana: number[] }) {
    try {
      if (formMode === 'edit' && editingId) {
        await PlanningService.updateRecurringPlan(editingId, {
          concepto: formData.concepto,
          montoPrevisto: formData.monto,
          diasSemana: formData.diasSemana,
        });
      } else {
        await PlanningService.createRecurringPlan({
          concepto: formData.concepto,
          montoPrevisto: formData.monto,
          diasSemana: formData.diasSemana,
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
    setDeleteTarget(editingId);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      await PlanningService.removeRecurringPlan(deleteTarget);
      await refreshPlans();
      closeForm();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo eliminar');
    }
  }

  const editingPlan =
    formMode === 'edit' && editingId
      ? plans.find((p) => p.id === editingId) ?? null
      : null;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Plan"
        onBack={() => navigation.navigate('Inicio')}
      />
      <FlatList
        contentContainerStyle={s.scroll}
        data={data?.days ?? []}
        keyExtractor={(item) => item.fecha}
        initialNumToRender={12}
        windowSize={7}
        ListHeaderComponent={
          <>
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

            <View style={[s.divider, { borderTopColor: colors.border }]}>
              <Text style={[s.dividerText, { color: colors.textSecondary }]}>Detalle por día</Text>
            </View>

            {isLoading ? (
              <Text style={[s.empty, { color: colors.textSecondary }]}>Cargando…</Text>
            ) : !data || data.days.length === 0 ? (
              <Text style={[s.empty, { color: colors.textSecondary }]}>
                No hay días en este período. Crea un plan recurrente abajo.
              </Text>
            ) : null}
          </>
        }
        renderItem={({ item }) => <DayComparisonCard day={item} />}
        ListFooterComponent={
          <>
            <View style={[s.divider, { borderTopColor: colors.border }]}>
              <Text style={[s.dividerText, { color: colors.textSecondary }]}>Planes recurrentes</Text>
            </View>

            {formMode === 'closed' ? (
              <Pressable
                onPress={openAdd}
                style={({ pressed }) => [
                  s.addPlanButton,
                  { backgroundColor: colors.accent },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.addPlanButtonText, { color: colors.chipActiveText }]}>+ Agregar plan recurrente</Text>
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
              <Text style={[s.empty, { color: colors.textSecondary }]}>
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
                      s.planCard,
                      { backgroundColor: colors.surface, borderColor: isExpanded ? colors.accent : colors.border },
                      pressed && s.pressed,
                    ]}
                  >
                    <View style={s.planHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={[s.planNombre, { color: colors.textPrimary }]}>{plan.concepto}</Text>
                        <View style={s.planDaysRow}>
                          {plan.diasSemana.map((d) => (
                            <View
                              key={d}
                              style={[
                                s.planDayChip,
                                { backgroundColor: plan.diasSemana.includes(d) ? colors.accent : colors.surfaceAlt },
                              ]}
                            >
                              <Text
                                style={[
                                  s.planDayText,
                                  { color: plan.diasSemana.includes(d) ? colors.chipActiveText : colors.textMuted },
                                ]}
                              >
                                {DAY_SHORT[d]}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                      <Text style={[s.planMonto, { color: colors.accent }]}>
                        {formatCurrency(plan.montoPrevisto)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            )}

            {plans.length > 0 ? (
              <Text style={[s.footerHint, { color: colors.textMuted }]}>
                Toca un plan para editarlo o eliminarlo.
              </Text>
            ) : null}

            <Text style={s.spacer} />
          </>
        }
      />
      <ConfirmDeleteModal
        visible={deleteTarget !== null}
        title="Eliminar plan"
        message="¿Eliminar este plan recurrente? Los días ya planeados se quitarán del comparativo."
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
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
  divider: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dividerText: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  empty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  addPlanButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  addPlanButtonText: {
    ...typography.button,
  },
  planCard: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  planNombre: {
    ...typography.body,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayText: {
    fontSize: 11,
    fontWeight: '700',
  },
  planMonto: {
    ...typography.body,
    fontWeight: '700',
  },
  pressed: { opacity: 0.7 },
  footerHint: {
    ...typography.caption,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  spacer: { height: spacing.xl },
});
