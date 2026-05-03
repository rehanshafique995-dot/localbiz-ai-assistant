import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserFrame} from '../components/BrowserFrame';
import {Caption} from '../components/Caption';
import {FeaturePill} from '../components/FeaturePill';
import {SceneTitle} from '../components/SceneTitle';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {colors, pageStyle} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, scaleIn, slideUp, stagger} from '../utils/animation';

export const ConfigurationScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = productCopy.scenes.configuration;
  const glow = interpolate(Math.sin(frame * 0.08), [-1, 1], [0.18, 0.42]);

  return (
    <AbsoluteFill style={pageStyle}>
      <SceneTitle
        align="left"
        eyebrow={scene.eyebrow}
        headline={scene.headline}
        subtext={scene.punchLine}
        style={{position: 'absolute', left: 76, top: 76, ...slideUp(frame, 0, 34, 24)}}
      />

      <div
        style={{
          position: 'absolute',
          right: 76,
          top: 315,
          width: 500,
          ...scaleIn(frame, fps, 10, 0.93),
        }}
      >
        <BrowserFrame contentStyle={{height: 650}} url="localbiz.ai/config">
          <ScreenshotCard
            alt="Business configuration panel"
            borderRadius={0}
            fit="cover"
            scale={1.04}
            shadow={false}
            src={screenshots.config}
          />
        </BrowserFrame>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 76,
          top: 375,
          width: 404,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {scene.chips.map((chip, index) => (
          <div key={chip} style={{opacity: fadeIn(frame, stagger(index, 10, 34), 18)}}>
            <FeaturePill tone={index === 2 ? 'green' : 'blue'}>{chip}</FeaturePill>
          </div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 92,
          top: 748,
          width: 360,
          minHeight: 196,
          borderRadius: 30,
          background: '#FFFFFF',
          border: `1px solid ${colors.border}`,
          boxShadow: '0 20px 60px rgba(15,23,42,0.11)',
          padding: 28,
          opacity: fadeIn(frame, 82, 20),
        }}
      >
        <p style={{margin: 0, color: colors.blue, fontSize: 19, fontWeight: 900}}>Business notes</p>
        <p style={{margin: '14px 0 0', color: colors.navy, fontSize: 28, lineHeight: 1.18, fontWeight: 900}}>
          Add timely context without rebuilding the app.
        </p>
        <div
          style={{
            marginTop: 20,
            height: 12,
            borderRadius: 999,
            background: `rgba(37, 99, 235, ${glow})`,
          }}
        />
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
