import type {CSSProperties} from 'react';

export const colors = {
  background: '#F8FAFC',
  card: '#FFFFFF',
  navy: '#0F172A',
  muted: '#64748B',
  blue: '#2563EB',
  blueDark: '#1D4ED8',
  blueSoft: '#DBEAFE',
  cyan: '#0EA5E9',
  green: '#22C55E',
  border: '#E2E8F0',
  shadow: 'rgba(15, 23, 42, 0.14)',
  darkMuted: '#CBD5E1',
};

export const fontFamily =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const monoFamily =
  '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace';

export const pageStyle: CSSProperties = {
  background:
    'radial-gradient(circle at 20% 12%, rgba(37, 99, 235, 0.16), transparent 34%), radial-gradient(circle at 88% 8%, rgba(14, 165, 233, 0.14), transparent 34%), #F8FAFC',
  color: colors.navy,
  fontFamily,
  overflow: 'hidden',
};

export const safeArea = {
  x: 72,
  top: 78,
  bottom: 84,
};

export const softShadow =
  '0 28px 90px rgba(15, 23, 42, 0.16), 0 8px 24px rgba(15, 23, 42, 0.08)';

export const cardShadow =
  '0 18px 50px rgba(15, 23, 42, 0.12), 0 3px 12px rgba(15, 23, 42, 0.06)';
