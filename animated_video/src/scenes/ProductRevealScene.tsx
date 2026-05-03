import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserFrame} from '../components/BrowserFrame';
import {Caption} from '../components/Caption';
import {FeaturePill} from '../components/FeaturePill';
import {LogoMark} from '../components/LogoMark';
import {SceneTitle} from '../components/SceneTitle';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {colors, pageStyle} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, scaleIn, slideUp, stagger} from '../utils/animation';

export const ProductRevealScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = productCopy.scenes.reveal;
  const zoom = interpolate(frame, [0, 150], [1, 1.055], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={pageStyle}>
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 72,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          ...slideUp(frame, 0, 28, 22),
        }}
      >
        <LogoMark size={54} />
        <div>
          <div style={{color: colors.blue, fontSize: 18, fontWeight: 900}}>{scene.eyebrow}</div>
          <div style={{color: colors.navy, fontSize: 24, fontWeight: 900}}>
            {productCopy.productName}
          </div>
        </div>
      </div>

      <SceneTitle
        eyebrow={scene.eyebrow}
        headline={scene.headline}
        subtext={scene.subtext}
        style={{position: 'absolute', left: 90, right: 90, top: 178, ...slideUp(frame, 10, 36, 28)}}
      />

      <div style={{position: 'absolute', left: 92, right: 92, top: 410, ...scaleIn(frame, fps, 16, 0.92)}}>
        <BrowserFrame contentStyle={{height: 585}} url="localbiz.ai">
          <ScreenshotCard
            alt="LocalBiz hero page"
            borderRadius={0}
            fit="cover"
            scale={zoom}
            shadow={false}
            src={screenshots.hero}
          />
        </BrowserFrame>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 1064,
          display: 'flex',
          justifyContent: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {scene.industries.map((industry, index) => (
          <div key={industry} style={{opacity: fadeIn(frame, stagger(index, 6, 48), 16)}}>
            <FeaturePill>{industry}</FeaturePill>
          </div>
        ))}
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
