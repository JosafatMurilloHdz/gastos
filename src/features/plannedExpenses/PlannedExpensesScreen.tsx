import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { colors, spacing, typography } from '../../theme';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Plan'>;

export function PlannedExpensesScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Gastos planificados"
        onBack={() => navigation.navigate('Inicio')}
      />
      <View style={styles.center}>
        <Text style={styles.icon}>✓</Text>
        <Text style={styles.title}>Próximamente</Text>
        <Text style={styles.subtitle}>
          Aquí podrás crear la checklist de lo que prevés gastar en un día
          concreto.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  icon: {
    fontSize: 56,
    color: colors.accent,
    fontWeight: '700',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
