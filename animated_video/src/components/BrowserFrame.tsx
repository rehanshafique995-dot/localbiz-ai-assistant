import type {CSSProperties, ReactNode} from 'react';
import {cardShadow, colors} from '../styles/theme';

type BrowserFrameProps = {
  children: ReactNode;
  url?: string;
  title?: string;
  variant?: 'light' | 'dark';
  style?: CSSProperties;
  contentStyle?: CSSProperties;
};

export const BrowserFrame = ({
  children,
  url = 'localbiz.ai/demo',
  title = 'LocalBiz AI Assistant',
  variant = 'light',
  style,
  contentStyle,
}: BrowserFrameProps) => {
  const isDark = variant === 'dark';

  return (
    <div
      style={{
        borderRadius: 32,
        overflow: 'hidden',
        background: isDark ? '#111827' : colors.card,
        border: isDark ? '1px solid rgba(255,255,255,0.14)' : `1px solid ${colors.border}`,
        boxShadow: cardShadow,
        ...style,
      }}
    >
      <div
        style={{
          height: 64,
          display: 'grid',
          gridTemplateColumns: '92px 1fr 180px',
          alignItems: 'center',
          gap: 16,
          padding: '0 22px',
          background: isDark ? 'rgba(15,23,42,0.96)' : '#FFFFFF',
          borderBottom: isDark ? '1px solid rgba(255,255,255,0.12)' : `1px solid ${colors.border}`,
        }}
      >
        <div style={{display: 'flex', gap: 8}}>
          {['#EF4444', '#F59E0B', '#22C55E'].map((dot) => (
            <span
              key={dot}
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: dot,
              }}
            />
          ))}
        </div>

        <div
          style={{
            height: 34,
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            background: isDark ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
            color: isDark ? '#CBD5E1' : colors.muted,
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          {url}
        </div>

        <div
          style={{
            color: isDark ? '#CBD5E1' : colors.muted,
            fontSize: 15,
            fontWeight: 800,
            textAlign: 'right',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </div>
      </div>

      <div style={{background: '#FFFFFF', ...contentStyle}}>{children}</div>
    </div>
  );
};
