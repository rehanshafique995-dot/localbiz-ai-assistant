import type {CSSProperties, ReactNode} from 'react';
import {colors} from '../styles/theme';

type CaptionProps = {
  children: ReactNode;
  dark?: boolean;
  style?: CSSProperties;
};

export const Caption = ({children, dark = false, style}: CaptionProps) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 72,
        bottom: 54,
        minHeight: 68,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px 30px',
        borderRadius: 28,
        background: dark ? 'rgba(15, 23, 42, 0.76)' : 'rgba(255,255,255,0.9)',
        border: dark ? '1px solid rgba(255,255,255,0.14)' : `1px solid ${colors.border}`,
        boxShadow: dark ? '0 16px 46px rgba(0,0,0,0.2)' : '0 16px 42px rgba(15,23,42,0.1)',
        color: dark ? '#F8FAFC' : colors.navy,
        fontSize: 27,
        fontWeight: 750,
        lineHeight: 1.28,
        textAlign: 'center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
