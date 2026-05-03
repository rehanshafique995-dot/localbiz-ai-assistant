import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Caption} from '../components/Caption';
import {FloatingQuestion} from '../components/FloatingQuestion';
import {LogoMark} from '../components/LogoMark';
import {productCopy} from '../data/copy';
import {colors, pageStyle} from '../styles/theme';
import {fadeIn, slideUp} from '../utils/animation';

export const HookScene = () => {
  const frame = useCurrentFrame();
  const scene = productCopy.scenes.hook;
  const backgroundScale = interpolate(frame, [0, 120], [1, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const glowOpacity = interpolate(frame, [0, 36, 120], [0.58, 0.9, 0.78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const questionPositions = [
    [96, 300],
    [720, 284],
    [160, 950],
    [720, 910],
    [90, 610],
    [745, 620],
  ];

  return (
    <AbsoluteFill style={pageStyle}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 43%, rgba(37,99,235,0.2), transparent 34%), radial-gradient(circle at 50% 75%, rgba(14,165,233,0.09), transparent 36%)',
          opacity: glowOpacity,
          transform: `scale(${backgroundScale})`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 168,
          right: 168,
          top: 372,
          height: 390,
          borderRadius: 58,
          background: 'rgba(255,255,255,0.56)',
          border: '1px solid rgba(226,232,240,0.82)',
          boxShadow: '0 28px 90px rgba(15,23,42,0.08)',
          opacity: fadeIn(frame, 6, 28),
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 76,
          top: 74,
          ...slideUp(frame, 0, 20, 26),
        }}
      >
        <LogoMark />
      </div>

      {scene.questions.map((question, index) => (
        <FloatingQuestion
          index={index}
          key={question}
          text={question}
          x={questionPositions[index][0]}
          y={questionPositions[index][1]}
        />
      ))}

      <div
        style={{
          position: 'absolute',
          left: 95,
          right: 95,
          top: 430,
          ...slideUp(frame, 14, 36, 34),
        }}
      >
        <div
          style={{
            margin: '0 auto 26px',
            width: 126,
            height: 8,
            borderRadius: 999,
            background: colors.blue,
            opacity: 0.95,
            transform: `scaleX(${interpolate(frame, [18, 48], [0.35, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })})`,
          }}
        />
        <h1
          style={{
            margin: 0,
            color: colors.navy,
            fontSize: 76,
            lineHeight: 0.98,
            letterSpacing: -3,
            fontWeight: 950,
            textAlign: 'center',
            textWrap: 'balance',
          }}
        >
          {scene.headline}
        </h1>
        <p
          style={{
            margin: '28px auto 0',
            maxWidth: 680,
            textAlign: 'center',
            color: colors.muted,
            fontSize: 32,
            lineHeight: 1.28,
            fontWeight: 650,
          }}
        >
          {scene.subtext}
        </p>
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
