import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {
  PRESETS,
  type ThemeColors,
  type ThemeEffects,
  type ThemePreset,
  type ThemePresetDefinition,
  getPresetDefinition,
} from './tokens';

const STORAGE_KEY = 'app.theme.preset';
const LEGACY_STORAGE_KEY = 'app.theme.mode';

interface ThemeContextValue {
  /** Preset activo (p. ej. 'glass'). */
  preset: ThemePreset;
  /** Si el preset actual se considera oscuro ( StatusBar / NavTheme). */
  isDark: boolean;
  /** Paleta de colores activa. */
  colors: ThemeColors;
  /** Efectos visuales extra (glass/bubble). */
  effects: ThemeEffects;
  /** Lista completa de presets disponibles para la galería de Ajustes. */
  availablePresets: ReadonlyArray<ThemePresetDefinition>;
  /** Aplica un preset y lo persiste en SecureStore. */
  setPreset: (preset: ThemePreset) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
}

/** Convierte el valor legacy `app.theme.mode` al nuevo esquema de presets. */
function legacyModeToPreset(mode: string | null): ThemePreset | null {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  if (mode === 'system') return 'autoLightDark';
  return null;
}

export function ThemeProvider({ children }: ThemeProviderProps): React.JSX.Element {
  const systemScheme = useColorScheme();
  const [preset, setPresetState] = useState<ThemePreset>('autoLightDark');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        // 1) Nueva clave.
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        if (stored && PRESETS.some((p) => p.key === stored)) {
          setPresetState(stored as ThemePreset);
          setLoaded(true);
          return;
        }
        // 2) Migración legacy `app.theme.mode`.
        const legacy = await SecureStore.getItemAsync(LEGACY_STORAGE_KEY);
        const migrated = legacyModeToPreset(legacy);
        if (migrated) {
          setPresetState(migrated);
          await SecureStore.setItemAsync(STORAGE_KEY, migrated);
          // Best-effort: no borramos la clave legacy por si hay rollback.
        }
      } catch {
        // Silent: en caso de error permanecemos en el default.
      }
      setLoaded(true);
    })();
  }, []);

  const setPreset = useCallback((next: ThemePreset) => {
    setPresetState(next);
    SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => {});
  }, []);

  const definition = getPresetDefinition(preset);

  // Si el preset sigue el esquema del sistema, elegimos light/dark según
  // `useColorScheme()`. En cualquier otro caso respetamos el preset tal cual.
  const effectiveIsDark = useMemo(() => {
    if (definition.followsSystem) return systemScheme !== 'light';
    return definition.isDark;
  }, [definition, systemScheme]);

  const colors = useMemo<ThemeColors>(() => {
    if (definition.followsSystem) {
      return effectiveIsDark
        ? getPresetDefinition('dark').colors
        : getPresetDefinition('light').colors;
    }
    return definition.colors;
  }, [definition, effectiveIsDark]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preset,
      isDark: effectiveIsDark,
      colors,
      effects: definition.effects,
      availablePresets: PRESETS,
      setPreset,
    }),
    [preset, effectiveIsDark, colors, definition, setPreset],
  );

  // `loaded` se expone solo para que el primer render no parpadee.
  // No bloqueamos la UI: el default `autoLightDark` es razonable.
  void loaded;

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme debe usarse dentro de un ThemeProvider');
  }
  return ctx;
}
