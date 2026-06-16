import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { useTheme, spacing, typography } from '../../theme';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Historial'>;

export function DailyComparisonScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Comparativa diaria"
        onBack={() => navigation.navigate('Inicio')}
      />
      <View style={s.center}>
        <Text style={[s.icon, { color: colors.accent }]}>⇆</Text>
        <Text style={[s.title, { color: colors.textPrimary }]}>Próximamente</Text>
        <Text style={[s.subtitle, { color: colors.textSecondary }]}>
          Aquí verás el cruce entre lo planificado y lo real de cada día.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  icon: {
    fontSize: 56,
    fontWeight: '700',
  },
  title: {
    ...typography.title,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
  },
});
