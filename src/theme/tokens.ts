export const colors = {
  bg: '#0F1115',
  surface: '#171A21',
  surfaceAlt: '#1F232C',
  border: '#2A2F3A',
  textPrimary: '#F4F6FA',
  textSecondary: '#9AA3B2',
  textMuted: '#6B7280',
  accent: '#4ADE80',
  accentMuted: '#1E3A2A',
  danger: '#F87171',
  warning: '#FBBF24',
  success: '#34D399',
  chipBg: '#22272F',
  chipActiveBg: '#4ADE80',
  chipActiveText: '#0B0F0D',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 56, fontWeight: '700' as const, letterSpacing: -1 },
  title: { fontSize: 22, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '500' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  button: { fontSize: 17, fontWeight: '700' as const },
} as const;
