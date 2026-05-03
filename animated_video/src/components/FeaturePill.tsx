import type {ReactNode} from 'react';
import {colors, monoFamily} from '../styles/theme';

type FeaturePillProps = {
  children: ReactNode;
  tone?: 'blue' | 'green' | 'dark' | 'light';
};

export const FeaturePill = ({children, tone = 'blue'}: FeaturePillProps) => {
  const tones = {
    blue: {background: colors.blueSoft, color: colors.blueDark, border: 'rgba(37,99,235,0.18)'},
    green: {background: 'rgba(34,197,94,0.12)', color: '#15803D', border: 'rgba(34,197,94,0.2)'},
    dark: {background: 'rgba(15,23,42,0.86)', color: '#FFFFFF', border: 'rgba(255,255,255,0.16)'},
    light: {background: '#FFFFFF', color: colors.navy, border: colors.border},
  };
  const current = tones[tone];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 42,
        padding: '0 18px',
        borderRadius: 999,
        background: current.background,
        color: current.color,
        border: `1px solid ${current.border}`,
        fontFamily: monoFamily,
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: 0.2,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
};
