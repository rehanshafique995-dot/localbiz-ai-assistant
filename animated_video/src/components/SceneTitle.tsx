import type {CSSProperties} from 'react';
import {colors} from '../styles/theme';

type SceneTitleProps = {
  eyebrow?: string;
  headline: string;
  subtext?: string;
  align?: 'left' | 'center';
  light?: boolean;
  style?: CSSProperties;
};

export const SceneTitle = ({
  eyebrow,
  headline,
  subtext,
  align = 'center',
  light = false,
  style,
}: SceneTitleProps) => {
  return (
    <div
      style={{
        textAlign: align,
        color: light ? '#FFFFFF' : colors.navy,
        ...style,
      }}
    >
      {eyebrow && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 38,
            padding: '0 16px',
            borderRadius: 999,
            background: light ? 'rgba(255,255,255,0.12)' : colors.blueSoft,
            color: light ? '#DBEAFE' : colors.blueDark,
            fontSize: 18,
            fontWeight: 850,
            letterSpacing: 0.2,
            marginBottom: 18,
          }}
        >
          {eyebrow}
        </div>
      )}

      <h1
        style={{
          margin: 0,
          fontSize: align === 'center' ? 68 : 58,
          lineHeight: 0.98,
          letterSpacing: -2.6,
          maxWidth: align === 'center' ? 900 : 720,
          fontWeight: 950,
        }}
      >
        {headline}
      </h1>

      {subtext && (
        <p
          style={{
            margin: '22px 0 0',
            color: light ? '#CBD5E1' : colors.muted,
            fontSize: 27,
            lineHeight: 1.35,
            maxWidth: align === 'center' ? 760 : 650,
            fontWeight: 560,
          }}
        >
          {subtext}
        </p>
      )}
    </div>
  );
};
