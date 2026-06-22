/**
 * Sistema de temas de la app.
 *
 * Cada preset expone un contrato mínimo (`ThemeColors`) más una bandera
 * `isDark` por preset (para setStatusBar / NavigationTheme) y, cuando
 * aplica, metadatos de efecto (`glass`, `bubble`).
 *
 * La persistencia vive en `ThemeContext.tsx` con la clave `app.theme.preset`.
 * Para retro-compatibilidad, al primer arranque se lee la clave legacy
 * `app.theme.mode` y se mapea `system/light/dark` a su preset equivalente.
 */

export type ThemeMode = 'light' | 'dark' | 'system';

/**
 * Presets nombrados disponibles desde Ajustes. Distintos de `ThemeMode`:
 * `'system'` deja de ser un preset y se reemplaza por `autoLightDark`
 * como meta-preset que sigue el esquema del sistema operativo.
 *
 * Si añadís un preset nuevo, agregalo a `PRESETS` abajo y defini sus colores.
 */
export type ThemePreset =
  | 'light'
  | 'dark'
  | 'autoLightDark'
  | 'glass'
  | 'bubble'
  | 'neon'
  | 'pastel'
  | 'forest'
  | 'mono';

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentMuted: string;
  danger: string;
  dangerMuted: string;
  warning: string;
  warningMuted: string;
  success: string;
  chipBg: string;
  chipActiveBg: string;
  chipActiveText: string;
  overlay: string;
  shadow: string;
  tabBarBg: string;
  tabBarBorder: string;
  inputBg: string;
  cardShadow: string;
}

/**
 * Metadatos visuales extra que algunos presets necesitan (glass, bubble).
 * Los componentes los consumen vía `useTheme().effects` en modo opt-in.
 */
export interface ThemeEffects {
  /** Activa visual glassmorphism: fondo translúcido + blur simulado + borde sutil. */
  glass: boolean;
  /** Activa estética bubble: esquinas muy redondas, sombras pronunciadas, espaciado extra. */
  bubble: boolean;
  /** Radio base sugerido en dp para Cards/Surfaces (cuando bubble activo suele ser mayor). */
  surfaceRadius: number;
  /** Blur en px para usar como `blurRadius` de `Image` o fallback Android (sin `backdropFilter`). */
  backdropBlur: number;
  /** Opacidad del header/tabBar translúcido (0..1). */
  translucentOverlay: number;
}

export interface ThemePresetDefinition {
  key: ThemePreset;
  /** Etiqueta visible en la galería de Ajustes. */
  label: string;
  /** Glifo Unicode de avatar en la galería (1..2 caracteres). */
  glyph: string;
  /** Si el preset se considera oscuro (controla StatusBar / NavTheme). */
  isDark: boolean;
  /** Si sigue el esquema del sistema (light/dark según `useColorScheme`). */
  followsSystem: boolean;
  /** Paleta de colores cuando no es `followsSystem`. Para `autoLightDark` es `lightColors`. */
  colors: ThemeColors;
  /** Metadatos de efectos visuales aplicables. */
  effects: ThemeEffects;
}

const baseEffects: ThemeEffects = {
  glass: false,
  bubble: false,
  surfaceRadius: 16,
  backdropBlur: 0,
  translucentOverlay: 1,
};

const glassEffects: ThemeEffects = {
  glass: true,
  bubble: false,
  surfaceRadius: 20,
  backdropBlur: 16,
  translucentOverlay: 0.72,
};

const bubbleEffects: ThemeEffects = {
  glass: false,
  bubble: true,
  surfaceRadius: 24,
  backdropBlur: 0,
  translucentOverlay: 1,
};

// ---------------------------------------------------------------------------
// Paletas base (light / dark)
// ---------------------------------------------------------------------------

export const lightColors: ThemeColors = {
  bg: '#F4F5FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EBEDF5',
  border: '#DDE0EC',
  textPrimary: '#1A1A30',
  textSecondary: '#6B6B88',
  textMuted: '#9A9AB4',
  accent: '#00B877',
  accentMuted: '#E0F5ED',
  danger: '#E84545',
  dangerMuted: '#FDE8E8',
  warning: '#E5A000',
  warningMuted: '#FFF3D6',
  success: '#00B877',
  chipBg: '#E4E6F0',
  chipActiveBg: '#00B877',
  chipActiveText: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.4)',
  shadow: 'rgba(0,0,0,0.08)',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E8EAF0',
  inputBg: '#F0F1F8',
  cardShadow: 'rgba(0,0,0,0.06)',
};

export const darkColors: ThemeColors = {
  bg: '#0B0B14',
  surface: '#151522',
  surfaceAlt: '#1D1D2E',
  border: '#2B2B42',
  textPrimary: '#F0F0F8',
  textSecondary: '#9494B0',
  textMuted: '#5E5E7A',
  accent: '#00D68F',
  accentMuted: '#0D3B2A',
  danger: '#FF6B6B',
  dangerMuted: '#3A1F2A',
  warning: '#FFB84D',
  warningMuted: '#3A2F1F',
  success: '#00D68F',
  chipBg: '#20203A',
  chipActiveBg: '#00D68F',
  chipActiveText: '#0B0B14',
  overlay: 'rgba(0,0,0,0.7)',
  shadow: 'rgba(0,0,0,0.4)',
  tabBarBg: '#111120',
  tabBarBorder: '#222238',
  inputBg: '#1A1A2C',
  cardShadow: 'rgba(0,0,0,0.3)',
};

// ---------------------------------------------------------------------------
// Presets adicionales
// ---------------------------------------------------------------------------

const glassColors: ThemeColors = {
  bg: '#0E1418',
  surface: 'rgba(30, 40, 52, 0.78)',
  surfaceAlt: 'rgba(48, 60, 76, 0.7)',
  border: 'rgba(120, 200, 220, 0.32)',
  textPrimary: '#EEFAFF',
  textSecondary: '#ABD3DF',
  textMuted: '#6E8FA0',
  accent: '#4DE1FF',
  accentMuted: 'rgba(77, 225, 255, 0.2)',
  danger: '#FF6B8B',
  dangerMuted: 'rgba(255, 107, 139, 0.18)',
  warning: '#FFD166',
  warningMuted: 'rgba(255, 209, 102, 0.18)',
  success: '#4DE1FF',
  chipBg: 'rgba(120, 200, 220, 0.18)',
  chipActiveBg: '#4DE1FF',
  chipActiveText: '#0E1418',
  overlay: 'rgba(0,0,0,0.55)',
  shadow: 'rgba(0,0,0,0.45)',
  tabBarBg: 'rgba(14, 20, 24, 0.72)',
  tabBarBorder: 'rgba(120, 200, 220, 0.22)',
  inputBg: 'rgba(40, 54, 70, 0.78)',
  cardShadow: 'rgba(0,0,0,0.4)',
};

const bubbleColors: ThemeColors = {
  bg: '#FFF6F0',
  surface: '#FFFFFF',
  surfaceAlt: '#FFEFE4',
  border: '#FFD7BF',
  textPrimary: '#3A2A22',
  textSecondary: '#8A6F63',
  textMuted: '#B5A096',
  accent: '#FF7A45',
  accentMuted: '#FFE3D6',
  danger: '#E5434A',
  dangerMuted: '#FFE0E2',
  warning: '#F0A500',
  warningMuted: '#FFEDD3',
  success: '#3DCB6E',
  chipBg: '#FFEAD9',
  chipActiveBg: '#FF7A45',
  chipActiveText: '#FFFFFF',
  overlay: 'rgba(58, 42, 34, 0.45)',
  shadow: 'rgba(255, 122, 69, 0.22)',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#FFD7BF',
  inputBg: '#FFF0E7',
  cardShadow: 'rgba(255, 122, 69, 0.16)',
};

const neonColors: ThemeColors = {
  bg: '#06060F',
  surface: '#0D0D1F',
  surfaceAlt: '#13132A',
  border: '#3A1F7A',
  textPrimary: '#F5F5FF',
  textSecondary: '#B79BFF',
  textMuted: '#7A65A6',
  accent: '#FF2BD6',
  accentMuted: 'rgba(255, 43, 214, 0.2)',
  danger: '#FF3366',
  dangerMuted: 'rgba(255, 51, 102, 0.2)',
  warning: '#FFD700',
  warningMuted: 'rgba(255, 215, 0, 0.2)',
  success: '#39FFA0',
  chipBg: '#1A1A38',
  chipActiveBg: '#FF2BD6',
  chipActiveText: '#06060F',
  overlay: 'rgba(0,0,0,0.72)',
  shadow: 'rgba(255, 43, 214, 0.22)',
  tabBarBg: '#0B0B16',
  tabBarBorder: '#3A1F7A',
  inputBg: '#1A1A2C',
  cardShadow: 'rgba(255, 43, 214, 0.18)',
};

const pastelColors: ThemeColors = {
  bg: '#FFF7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#FBEAF2',
  border: '#F1D6E5',
  textPrimary: '#4A3142',
  textSecondary: '#8A6B85',
  textMuted: '#BFA3BD',
  accent: '#B57FBC',
  accentMuted: '#F2E4F4',
  danger: '#E0859C',
  dangerMuted: '#FBE0E8',
  warning: '#E9B96E',
  warningMuted: '#FCF1DC',
  success: '#7FC9A9',
  chipBg: '#F6E4EF',
  chipActiveBg: '#B57FBC',
  chipActiveText: '#FFFFFF',
  overlay: 'rgba(74, 49, 66, 0.36)',
  shadow: 'rgba(181, 127, 188, 0.18)',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#F1D6E5',
  inputBg: '#FBEAF2',
  cardShadow: 'rgba(181, 127, 188, 0.14)',
};

const forestColors: ThemeColors = {
  bg: '#0F1A14',
  surface: '#16261C',
  surfaceAlt: '#1E3225',
  border: '#345040',
  textPrimary: '#EFF6EF',
  textSecondary: '#A6C0A6',
  textMuted: '#6F8A72',
  accent: '#7BD389',
  accentMuted: 'rgba(123, 211, 137, 0.18)',
  danger: '#E0625E',
  dangerMuted: 'rgba(224, 98, 94, 0.18)',
  warning: '#D8B265',
  warningMuted: 'rgba(216, 178, 101, 0.18)',
  success: '#7BD389',
  chipBg: '#22392C',
  chipActiveBg: '#7BD389',
  chipActiveText: '#0F1A14',
  overlay: 'rgba(0,0,0,0.6)',
  shadow: 'rgba(0,0,0,0.36)',
  tabBarBg: '#112018',
  tabBarBorder: '#345040',
  inputBg: '#1A2D22',
  cardShadow: 'rgba(0,0,0,0.28)',
};

const monoColors: ThemeColors = {
  bg: '#FFFFFF',
  surface: '#FAFAFA',
  surfaceAlt: '#EAEAEA',
  border: '#D4D4D4',
  textPrimary: '#0A0A0A',
  textSecondary: '#5A5A5A',
  textMuted: '#9A9A9A',
  accent: '#0A0A0A',
  accentMuted: '#E4E4E4',
  danger: '#A02020',
  dangerMuted: '#F6E4E4',
  warning: '#8A6A00',
  warningMuted: '#F6ECC8',
  success: '#0A0A0A',
  chipBg: '#EAEAEA',
  chipActiveBg: '#0A0A0A',
  chipActiveText: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.42)',
  shadow: 'rgba(0,0,0,0.1)',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#D4D4D4',
  inputBg: '#F0F0F0',
  cardShadow: 'rgba(0,0,0,0.08)',
};

// ---------------------------------------------------------------------------
// Registro de presets
// ---------------------------------------------------------------------------

export const PRESETS: ReadonlyArray<ThemePresetDefinition> = [
  {
    key: 'light',
    label: 'Claro',
    glyph: '☀',
    isDark: false,
    followsSystem: false,
    colors: lightColors,
    effects: baseEffects,
  },
  {
    key: 'dark',
    label: 'Oscuro',
    glyph: '☾',
    isDark: true,
    followsSystem: false,
    colors: darkColors,
    effects: baseEffects,
  },
  {
    key: 'autoLightDark',
    label: 'Automático',
    glyph: '◐',
    isDark: false,
    followsSystem: true,
    colors: lightColors,
    effects: baseEffects,
  },
  {
    key: 'glass',
    label: 'Glass',
    glyph: '◇',
    isDark: true,
    followsSystem: false,
    colors: glassColors,
    effects: glassEffects,
  },
  {
    key: 'bubble',
    label: 'Bubble',
    glyph: '◉',
    isDark: false,
    followsSystem: false,
    colors: bubbleColors,
    effects: bubbleEffects,
  },
  {
    key: 'neon',
    label: 'Neón',
    glyph: '✦',
    isDark: true,
    followsSystem: false,
    colors: neonColors,
    effects: baseEffects,
  },
  {
    key: 'pastel',
    label: 'Pastel',
    glyph: '❀',
    isDark: false,
    followsSystem: false,
    colors: pastelColors,
    effects: baseEffects,
  },
  {
    key: 'forest',
    label: 'Forest',
    glyph: '♣',
    isDark: true,
    followsSystem: false,
    colors: forestColors,
    effects: baseEffects,
  },
  {
    key: 'mono',
    label: 'Mono',
    glyph: '▭',
    isDark: false,
    followsSystem: false,
    colors: monoColors,
    effects: baseEffects,
  },
];

const PRESET_BY_KEY: Record<ThemePreset, ThemePresetDefinition> = Object.fromEntries(
  PRESETS.map((p) => [p.key, p]),
) as Record<ThemePreset, ThemePresetDefinition>;

export function getPresetDefinition(key: ThemePreset): ThemePresetDefinition {
  return PRESET_BY_KEY[key];
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 56, fontWeight: '700' as const, letterSpacing: -1.5 },
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const },
  subtitle: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '500' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  small: { fontSize: 11, fontWeight: '500' as const },
  button: { fontSize: 17, fontWeight: '700' as const },
} as const;