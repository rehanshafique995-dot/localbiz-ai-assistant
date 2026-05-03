import {useCurrentFrame} from 'remotion';
import {colors} from '../styles/theme';
import {fadeIn, gentleFloat, stagger} from '../utils/animation';

type FloatingQuestionProps = {
  text: string;
  index: number;
  x: number;
  y: number;
};

export const FloatingQuestion = ({text, index, x, y}: FloatingQuestionProps) => {
  const frame = useCurrentFrame();
  const start = stagger(index, 8, 20);
  const opacity = fadeIn(frame, start, 16);
  const floatY = gentleFloat(frame, 10, 0.045, index * 0.8);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + floatY,
        opacity,
        transform: `scale(${0.94 + opacity * 0.06})`,
        minHeight: 54,
        display: 'flex',
        alignItems: 'center',
        borderRadius: 999,
        padding: '0 24px',
        background: '#FFFFFF',
        border: `1px solid ${colors.border}`,
        boxShadow: '0 14px 34px rgba(15,23,42,0.11)',
        color: colors.navy,
        fontSize: 24,
        fontWeight: 850,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};
