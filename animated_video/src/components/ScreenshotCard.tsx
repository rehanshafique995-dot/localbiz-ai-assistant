import type {CSSProperties} from 'react';
import {Img} from 'remotion';
import {colors, softShadow} from '../styles/theme';
import {screenshotSrc} from '../utils/assets';

type ScreenshotCardProps = {
  src?: string;
  alt: string;
  fit?: 'cover' | 'contain';
  scale?: number;
  borderRadius?: number;
  shadow?: boolean;
  style?: CSSProperties;
  imageStyle?: CSSProperties;
};

export const ScreenshotCard = ({
  src,
  alt,
  fit = 'contain',
  scale = 1,
  borderRadius = 24,
  shadow = true,
  style,
  imageStyle,
}: ScreenshotCardProps) => {
  if (!src) {
    return (
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          minHeight: 320,
          borderRadius,
          background: '#F1F5F9',
          border: `1px dashed ${colors.border}`,
          color: colors.muted,
          fontSize: 24,
          fontWeight: 800,
          ...style,
        }}
      >
        Missing screenshot: {alt}
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        borderRadius,
        background: '#FFFFFF',
        border: `1px solid ${colors.border}`,
        boxShadow: shadow ? softShadow : undefined,
        ...style,
      }}
    >
      <Img
        alt={alt}
        src={screenshotSrc(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: fit,
          display: 'block',
          transform: `scale(${scale})`,
          ...imageStyle,
        }}
      />
    </div>
  );
};
