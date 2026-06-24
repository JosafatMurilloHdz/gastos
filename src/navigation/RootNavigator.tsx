import React, { useMemo, useRef } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
  type PanResponderInstance,
} from 'react-native';
import {
  NavigationContainer,
  type Theme,
  useNavigation,
  useNavigationState,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QuickExpenseScreen } from '../features/quickExpense';
import { AccountsScreen } from '../features/accounts';
import { PlannedExpensesScreen } from '../features/plannedExpenses';
import { HistoryScreen } from '../features/history';
import { CatalogScreen } from '../features/catalog';
import { SecuritySettingsScreen } from '../features/security/SecuritySettingsScreen';
import { DailyComparisonScreen } from '../features/dailyComparison';
import { useTheme } from '../theme';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

/**
 * Orden de los tabs — coincide con el orden de registro en el Navigator.
 * Usado por el swipe horizontal: ir al índice vecino.
 */
const TAB_ORDER: ReadonlyArray<RootTabParamList[keyof RootTabParamList] extends undefined ? keyof RootTabParamList : never> = [
  'Inicio',
  'Cuentas',
  'Catalogo',
  'Plan',
  'Comparativa',
  'Historial',
  'Ajustes',
] as const;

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

interface SwipeContainerProps {
  /** Cuando false (app bloqueada, loading) el gesto queda deshabilitado. */
  swipeEnabled: boolean;
  children: React.ReactNode;
}

/**
 * Envuelve al Navigator con un `PanResponder` que detecta swipes
 * horizontales del usuario y dispara `navigation.navigate` al tab vecino.
 *
 * - Usa solo RN nativo (`PanResponder` + `Animated`): **sin dependencias nativas nuevas**, cumpliendo AGENTS.md §5.
 * - Sólo dispara el cambio de tab si el movimiento es predominantemente
 *   horizontal y supera un umbral mínimo de desplazamiento/velocidad.
 * - No interfiere con scroll vertical interno de las pantallas: el gesto
 *   horizontal nativo no captura movimientos verticales.
 * - Identifica el index del tab actual leyendo la `key` del route activo.
 *
 * Sensibilidad ajustable: SWIPE_THRESHOLD (dx mínimo) y SWIPE_VX (velocidad).
 */
const SWIPE_THRESHOLD = 50; // dx mínimo (px) para considerar swipe decisivo
const SWIPE_VX = 0.4; // velocidad mínima en pagina/sec (aprox)

function SwipeContainer({ swipeEnabled, children }: SwipeContainerProps): React.JSX.Element {
  const navigation = useNavigation();

  // Nombre del route activo de toda la jerarquía: la inner bottom tab
  // siempre es el más profundo, que es justamente el tab visible.
  const currentRouteName = useNavigationState(
    (state) => {
      if (!state) return undefined;
      let s = state;
      while (s && typeof s.index === 'number' && s.routes[s.index]?.state) {
        s = s.routes[s.index].state as typeof s;
      }
      return s && typeof s.index === 'number'
        ? (s.routes[s.index]?.name as (typeof TAB_ORDER)[number] | undefined)
        : undefined;
    },
  );

  // Refs estables para no reconstruir el PanResolver a cada cambio de ruta.
  const currentRef = useRef(currentRouteName);
  currentRef.current = currentRouteName;
  const navigateRef = useRef(navigation.navigate);
  navigateRef.current = navigation.navigate;

  // Offset para el mini feedback visual tipo rebote al cambiar de tab.
  const offset = useRef(new Animated.Value(0)).current;

  const responder = useMemo<PanResponderInstance>(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => swipeEnabled,
        onMoveShouldSetPanResponder: (_evt, gestureState) => {
          if (!swipeEnabled) return false;
          // Sólo si el gesto es predominantemente horizontal.
          return (
            Math.abs(gestureState.dx) > 12 &&
            Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.6
          );
        },
        onPanResponderMove: (_evt, g) => {
          // Drag visual continuo: el contenido sigue el dedo al 30%.
          // Da la impresión de "goma elástica" sin llegar a salirse de
          // pantalla entera (no queremos ver el fondo del navigator).
          offset.setValue(g.dx * 0.3);
        },
        onPanResponderRelease: (_evt, g) => {
          const { dx, vx } = g;
          const shouldNavigate =
            Math.abs(dx) >= SWIPE_THRESHOLD || Math.abs(vx) >= SWIPE_VX;
          // Spring con overshoot vuelve el navigator a su posición: si
          // pasó el umbral, el rebote antecede al cambio de tab y le da
          // un "kick" visual a la transición.
          Animated.spring(offset, {
            toValue: 0,
            useNativeDriver: true,
            tension: 90,
            friction: 8,
            overshootClamping: false,
          }).start();
          if (!shouldNavigate) return;
          // dx positivo → swipe hacia derecha → tab anterior.
          // dx negativo → swipe hacia izquierda → tab siguiente.
          const dir = dx > 0 ? -1 : 1;
          const currentName = currentRef.current;
          const currentIndex = currentName
            ? TAB_ORDER.indexOf(currentName)
            : -1;
          if (currentIndex < 0) return;
          const nextIndex = currentIndex + dir;
          if (nextIndex < 0 || nextIndex >= TAB_ORDER.length) return;
          navigateRef.current(TAB_ORDER[nextIndex] as never);
        },
      }),
    [swipeEnabled, offset],
  );

  return (
    <View
      style={swipeStyles.flex}
      // Si el swipe está deshabilitado, no bindamos handlers → el 100%
      // de los toques llegan a los hijos (útil cuando LockScreen aparece).
      {...(swipeEnabled ? responder.panHandlers : {})}
    >
      <Animated.View
        style={[
          swipeStyles.flex,
          {
            transform: [
              {
                translateX: offset,
              },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const swipeStyles = StyleSheet.create({
  flex: { flex: 1 },
});

export interface RootNavigatorProps {
  /** Si false, el swipe horizontal queda deshabilitado (apps bloqueada). */
  swipeEnabled?: boolean;
}

export function RootNavigator({
  swipeEnabled = true,
}: RootNavigatorProps): React.JSX.Element {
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
      <SwipeContainer swipeEnabled={swipeEnabled}>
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
          name="Comparativa"
          component={DailyComparisonScreen}
          options={{
            title: 'Comparativa',
            tabBarIcon: ({ focused }) => (
              <TabIcon glyph="⇆" focused={focused} />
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
      </SwipeContainer>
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
