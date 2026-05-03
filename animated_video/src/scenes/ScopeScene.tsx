import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserFrame} from '../components/BrowserFrame';
import {Caption} from '../components/Caption';
import {FeaturePill} from '../components/FeaturePill';
import {SceneTitle} from '../components/SceneTitle';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {colors, pageStyle} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, scaleIn, slideUp, stagger} from '../utils/animation';

export const ScopeScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = productCopy.scenes.scope;

  return (
    <AbsoluteFill style={pageStyle}>
      <SceneTitle
        align="left"
        eyebrow={scene.eyebrow}
        headline={scene.headline}
        style={{position: 'absolute', left: 72, top: 72, ...slideUp(frame, 0, 32, 22)}}
      />

      <div style={{position: 'absolute', left: 72, top: 316, width: 604, ...scaleIn(frame, fps, 10, 0.94)}}>
        <BrowserFrame contentStyle={{height: 560}} url="localbiz.ai/#faq">
          <ScreenshotCard
            alt="FAQ credibility section"
            borderRadius={0}
            fit="cover"
            scale={1.03}
            shadow={false}
            src={screenshots.faq}
          />
        </BrowserFrame>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 70,
          top: 326,
          width: 298,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {scene.labels.map((label, index) => (
          <div key={label} style={{opacity: fadeIn(frame, stagger(index, 8, 36), 16)}}>
            <FeaturePill tone={index === 0 ? 'green' : 'blue'}>{label}</FeaturePill>
          </div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          right: 70,
          top: 626,
          width: 298,
          borderRadius: 30,
          padding: 28,
          background: '#FFFFFF',
          border: `1px solid ${colors.border}`,
          boxShadow: '0 16px 44px rgba(15,23,42,0.1)',
          opacity: fadeIn(frame, 82, 18),
        }}
      >
        <p style={{margin: 0, color: colors.blue, fontSize: 18, fontWeight: 900}}>Allowed claims</p>
        <ul style={{margin: '18px 0 0', padding: '0 0 0 22px', color: colors.navy, fontSize: 23, lineHeight: 1.36, fontWeight: 760}}>
          {scene.allowed.map((claim) => (
            <li key={claim}>{claim}</li>
          ))}
        </ul>
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
