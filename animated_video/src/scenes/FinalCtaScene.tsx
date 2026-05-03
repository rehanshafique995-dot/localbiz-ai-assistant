import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Caption} from '../components/Caption';
import {FeaturePill} from '../components/FeaturePill';
import {LogoMark} from '../components/LogoMark';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {colors, fontFamily} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, slideUp, stagger} from '../utils/animation';

export const FinalCtaScene = () => {
  const frame = useCurrentFrame();
  const scene = productCopy.scenes.finalCta;
  const bgScale = interpolate(frame, [0, 120], [1.04, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 12%, rgba(37,99,235,0.34), transparent 36%), #0F172A',
        color: '#FFFFFF',
        fontFamily,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.13,
          transform: `scale(${bgScale})`,
          filter: 'saturate(0.8)',
        }}
      >
        <ScreenshotCard
          alt="Final CTA page background"
          borderRadius={0}
          fit="cover"
          shadow={false}
          src={screenshots.finalCta}
          style={{border: 'none'}}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 96,
          right: 96,
          top: 170,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          ...slideUp(frame, 0, 38, 24),
        }}
      >
        <LogoMark dark size={92} />
        <h1
          style={{
            margin: '34px 0 0',
            fontSize: 82,
            lineHeight: 0.96,
            letterSpacing: -3,
            fontWeight: 950,
          }}
        >
          {scene.headline}
        </h1>
        <p
          style={{
            margin: '24px 0 0',
            color: colors.darkMuted,
            fontSize: 32,
            lineHeight: 1.32,
            fontWeight: 650,
          }}
        >
          {scene.subtext}
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 625,
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        {productCopy.stack.map((item, index) => (
          <div key={item} style={{opacity: fadeIn(frame, stagger(index, 7, 42), 18)}}>
            <FeaturePill tone="dark">{item}</FeaturePill>
          </div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 116,
          right: 116,
          top: 790,
          borderRadius: 38,
          padding: '44px 52px',
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.18)',
          opacity: fadeIn(frame, 70, 22),
          textAlign: 'center',
        }}
      >
        <h2 style={{margin: 0, fontSize: 44, lineHeight: 1.08, fontWeight: 950}}>{scene.cta}</h2>
        <p style={{margin: '22px 0 0', color: colors.darkMuted, fontSize: 26, lineHeight: 1.3, fontWeight: 650}}>
          {scene.small}
        </p>
        <div
          style={{
            margin: '34px auto 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <p
            style={{
              margin: 0,
              color: colors.darkMuted,
              fontSize: 22,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              fontWeight: 900,
            }}
          >
            Designed & Developed by
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            {productCopy.builders.split(' and ').map((builder) => (
              <span
                key={builder}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 54,
                  padding: '0 24px',
                  borderRadius: 999,
                  background:
                    'linear-gradient(135deg, rgba(37,99,235,0.96), rgba(14,165,233,0.9))',
                  border: '1px solid rgba(255,255,255,0.22)',
                  boxShadow: '0 18px 44px rgba(37,99,235,0.3)',
                  color: '#FFFFFF',
                  fontSize: 27,
                  fontWeight: 950,
                  letterSpacing: -0.4,
                }}
              >
                {builder}
              </span>
            ))}
          </div>
        </div>
      </div>

      <Caption dark>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
