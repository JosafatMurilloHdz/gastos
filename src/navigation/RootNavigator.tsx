import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QuickExpenseScreen } from '../features/quickExpense';
import { AccountsScreen } from '../features/accounts';
import { PlannedExpensesScreen } from '../features/plannedExpenses';
import { HistoryScreen } from '../features/history';
import { CatalogScreen } from '../features/catalog';
import { SecuritySettingsScreen } from '../features/security/SecuritySettingsScreen';
import { colors } from '../theme';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

interface TabIconProps {
  glyph: string;
  focused: boolean;
}

function TabIcon({ glyph, focused }: TabIconProps): React.JSX.Element {
  return (
    <Text
      style={[
        styles.tabIcon,
        { color: focused ? colors.accent : colors.textMuted },
      ]}
    >
      {glyph}
    </Text>
  );
}

export function RootNavigator(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName="Inicio"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 64,
            paddingTop: 6,
            paddingBottom: 8,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        }}
      >
        <Tab.Screen
          name="Inicio"
          component={QuickExpenseScreen}
          options={{
            title: 'Inicio',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="＋" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Cuentas"
          component={AccountsScreen}
          options={{
            title: 'Cuentas',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="＄" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Catalogo"
          component={CatalogScreen}
          options={{
            title: 'Catálogo',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="▦" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Plan"
          component={PlannedExpensesScreen}
          options={{
            title: 'Plan',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="✓" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Historial"
          component={HistoryScreen}
          options={{
            title: 'Historial',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="≡" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Ajustes"
          component={SecuritySettingsScreen}
          options={{
            title: 'Ajustes',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="⚙" focused={focused} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 20,
    fontWeight: '700',
  },
});
