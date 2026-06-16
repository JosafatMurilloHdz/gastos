import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, type Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QuickExpenseScreen } from '../features/quickExpense';
import { AccountsScreen } from '../features/accounts';
import { PlannedExpensesScreen } from '../features/plannedExpenses';
import { HistoryScreen } from '../features/history';
import { CatalogScreen } from '../features/catalog';
import { SecuritySettingsScreen } from '../features/security/SecuritySettingsScreen';
import { useTheme, spacing } from '../theme';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

interface TabIconProps {
  glyph: string;
  focused: boolean;
}

function TabIcon({ glyph, focused }: TabIconProps): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <View style={[iconStyles.wrap, focused && { backgroundColor: colors.accent + '18' }]}>
      <Text
        style={[
          iconStyles.text,
          { color: focused ? colors.accent : colors.textMuted },
        ]}
      >
        {glyph}
      </Text>
    </View>
  );
}

export function RootNavigator(): React.JSX.Element {
  const { colors, isDark } = useTheme();

  const navTheme: Theme = {
    dark: isDark,
    colors: {
      primary: colors.accent,
      background: colors.bg,
      card: colors.tabBarBg,
      text: colors.textPrimary,
      border: colors.tabBarBorder,
      notification: colors.accent,
    },
    fonts: {
      regular: { fontFamily: 'System', fontWeight: '400' },
      medium: { fontFamily: 'System', fontWeight: '500' },
      bold: { fontFamily: 'System', fontWeight: '700' },
      heavy: { fontFamily: 'System', fontWeight: '800' },
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        initialRouteName="Inicio"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.tabBarBg,
            borderTopColor: colors.tabBarBorder,
            borderTopWidth: 1,
            height: 68,
            paddingTop: 6,
            paddingBottom: 10,
            elevation: 20,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 1,
            shadowRadius: 12,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
            marginTop: 2,
          },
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

const iconStyles = StyleSheet.create({
  wrap: {
    width: 32,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 18,
    fontWeight: '700',
  },
});
