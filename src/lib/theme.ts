import { Platform } from 'react-native';

export const colors = {
  paper: '#FAF6EC',
  paperElevated: '#FFFDF7',
  paperMuted: '#F3EDDF',
  ink: '#2B2721',
  inkSoft: '#6F675B',
  inkFaint: '#A79E8E',
  rule: '#E7DFCE',
  ruleStrong: '#D8CEB8',
  accent: '#B4552D',
  accentSoft: '#F2E1D6',
  accentPressed: '#96431F',
  success: '#3F6B4A',
  danger: '#A33B2E',
  white: '#FFFFFF',
  overlay: 'rgba(43, 39, 33, 0.42)',
} as const;

export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) as string,
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) as string,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  body: { fontSize: 16, lineHeight: 24, color: colors.ink },
  label: { fontSize: 13, lineHeight: 18, color: colors.inkSoft },
} as const;
