export type ThemeMode = 'light' | 'dark' | 'system';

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
