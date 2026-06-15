import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { useMovements } from '../../hooks/useMovements';
import { HistoryService } from '../../services/HistoryService';
import { colors, spacing, typography } from '../../theme';
import { MovementItem } from './components/MovementItem';
import { DaySummary } from './components/DaySummary';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Historial'>;

export function HistoryScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { movements, isLoading } = useMovements();

  const grouped = useMemo(
    () => HistoryService.groupByDay(movements),
    [movements],
  );
  const summaries = useMemo(
    () => HistoryService.summarizeByDay(movements),
    [movements],
  );
  const days = useMemo(
    () => Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a)),
    [grouped],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Historial"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {isLoading ? (
          <Text style={styles.empty}>Cargando…</Text>
        ) : days.length === 0 ? (
          <Text style={styles.empty}>
            Aún no hay movimientos. Agrega saldo o registra un gasto.
          </Text>
        ) : (
          days.map((day) => {
            const dayMovs = grouped.get(day) ?? [];
            const summary = summaries.get(day);
            return (
              <View key={day} style={styles.dayBlock}>
                <DaySummary fecha={day} summary={summary} />
                {dayMovs.map((m) => (
                  <MovementItem key={`${m.type}-${m.id}`} movement={m} />
                ))}
              </View>
            );
          })
        )}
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
  dayBlock: {
    gap: spacing.sm,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xxl,
  },
});
