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
  type NavigationContainerRefWithCurrent,
  type Theme,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QuickExpenseScreen } from '../features/quickExpense';
import { AccountsScreen } from '../features/accounts';
import { PlannedExpensesScreen } from '../features/plannedExpenses';
import { HistoryScreen } from '../features/history';
import { CatalogScreen } from '../features/catalog';
import { SecuritySettingsScreen } from '../features/security/SecuritySettingsScreen';
import { DailyComparisonScreen } from '../features/dailyComparison';
import { AccountDetailScreen } from '../features/accounts/AccountDetailScreen';
import { useTheme } from '../theme';
import type { RootTabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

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
  /**
   * Ref al NavigationContainer. Necesario para leer la ruta activa sin
   * depender de `useNavigationState`, que exige estar DENTRO de un navigator.
   * SwipeContainer queda como hermano del Tab.Navigator (no hijo), por lo
   * que no puede usar hooks de estado de navegación.
   */
  navigationRef: NavigationContainerRefWithCurrent<Record<string, object | undefined>>;
  children: React.ReactNode;
}

/**
 * Envuelve al Navigator con un `PanResponder` que detecta swipes
 * horizontales del usuario y dispara `navigation.navigate` al tab vecino.
 *
 * - Usa solo RN nativo (`PanResponder` + `Animated`): **sin dependencias nativas nuevas**, cumpliendo AGENTS.md §5.
 * - Sólo dispara el cambio de tab si el movimiento es **claramente** horizontal:
 *   el usuario debe mover al menos `MOVE_CLAIM_DX` px con una dominancia
 *   horizontal de `MOVE_CLAIM_RATIO`x sobre el eje vertical.
 * - **No roba el touch inicial**: `onStartShouldSetPanResponder` devuelve
 *   `false` para que el `ScrollView` de cada pantalla tome el gesto desde
 *   el primer frame. El `PanResponder` sólo reclama el gesto durante un
 *   `onMove`, nunca al inicio. Esto evita que un swipe vertical se
 *   interrumpa apenas el dedo se mueve un par de pixels.
 * - Identifica el index del tab actual leyendo la `key` del route activo
 *   a través del `NavigationContainerRef` (no `useNavigationState`, porque
 *   este componente queda fuera del Tab.Navigator).
 *
 * Sensibilidad ajustable (umbrales deliberadamente altos para no
 * interferir con scrolls verticales accidentales):
 * - `MOVE_CLAIM_DX`: px mínimos para que el PanResponder reclame el gesto
 *   del ScrollView durante un `onMove` (40 px es claramente intencional).
 * - `MOVE_CLAIM_RATIO`: |dx| debe ser al menos Nx mayor que |dy| (3x ⇒
 *   el usuario claramente está swipando horizontal, no scrolleando).
 * - `SWIPE_THRESHOLD`: dx mínimo al soltar para confirmar el cambio (100 px).
 * - `SWIPE_VX`: velocidad mínima en páginas/sec (0.8 ≈ swipe decidido).
 */
const MOVE_CLAIM_DX = 40; // px de movimiento horizontal para reclamar el gesto
const MOVE_CLAIM_RATIO = 3; // |dx| debe ser Nx mayor que |dy|
const SWIPE_THRESHOLD = 100; // dx mínimo (px) al soltar para cambiar de tab
const SWIPE_VX = 0.8; // velocidad mínima en paginas/sec (aprox)

function SwipeContainer({
  swipeEnabled,
  navigationRef,
  children,
}: SwipeContainerProps): React.JSX.Element {
  // Offset para el mini feedback visual tipo rebote al cambiar de tab.
  const offset = useRef(new Animated.Value(0)).current;

  const responder = useMemo<PanResponderInstance>(
    () =>
      PanResponder.create({
        // CRÍTICO: devolver `false` aquí para que el ScrollView hijo tome
        // el touch desde el primer frame. Si devolviéramos `true`, el
        // PanResponder reclamaría el gesto antes de que el usuario haya
        // movido el dedo, interrumpiendo cualquier scroll vertical con
        // un mínimo movimiento accidental.
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_evt, gestureState) => {
          if (!swipeEnabled) return false;
          // Sólo reclamar el gesto si el usuario está claramente
          // swipando horizontal. Requiere un movimiento horizontal
          // significativo y dominante sobre el vertical.
          return (
            Math.abs(gestureState.dx) > MOVE_CLAIM_DX &&
            Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * MOVE_CLAIM_RATIO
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
          const currentName = navigationRef.current?.getCurrentRoute()
            ?.name as (typeof TAB_ORDER)[number] | undefined;
          const currentIndex = currentName
            ? TAB_ORDER.indexOf(currentName)
            : -1;
          if (currentIndex < 0) return;
          const nextIndex = currentIndex + dir;
          if (nextIndex < 0 || nextIndex >= TAB_ORDER.length) return;
          navigationRef.current?.navigate(TAB_ORDER[nextIndex] as never);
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

interface TabNavigatorProps {
  swipeEnabled: boolean;
  navigationRef: NavigationContainerRefWithCurrent<Record<string, object | undefined>>;
}

function TabNavigator({ swipeEnabled, navigationRef }: TabNavigatorProps): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <SwipeContainer swipeEnabled={swipeEnabled} navigationRef={navigationRef}>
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
  );
}

export function RootNavigator({
  swipeEnabled = true,
}: RootNavigatorProps): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const navigationRef = useNavigationContainerRef<Record<string, object | undefined>>();

  // PERF-005: `navTheme` ahora con `useMemo` deps `[colors, isDark]`.
  // Antes se construía en cada render; `NavigationContainer` re-aplica
  // el tema a toda su jerarquía y puede causar re-mounts de
  // pantallas. Con useMemo, la referencia es estable entre renders
  // del RootNavigator (cambia solo cuando cambia el tema).
  const navTheme: Theme = useMemo(
    () => ({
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
    }),
    [colors, isDark],
  );

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs">
          {() => <TabNavigator swipeEnabled={swipeEnabled} navigationRef={navigationRef} />}
        </Stack.Screen>
        <Stack.Screen name="AccountDetail" component={AccountDetailScreen} />
      </Stack.Navigator>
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
