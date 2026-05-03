import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserFrame} from '../components/BrowserFrame';
import {Caption} from '../components/Caption';
import {FeaturePill} from '../components/FeaturePill';
import {SceneTitle} from '../components/SceneTitle';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {pageStyle} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, scaleIn, slideUp, stagger} from '../utils/animation';

export const ProductOverviewScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = productCopy.scenes.overview;
  const pan = interpolate(frame, [0, 210], [0, -390], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={pageStyle}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.18,
          filter: 'blur(1px)',
          transform: `translateY(${pan}px) scale(1.04)`,
        }}
      >
        <ScreenshotCard
          alt="Full LocalBiz page background"
          borderRadius={0}
          fit="cover"
          shadow={false}
          src={screenshots.fullpage}
          style={{border: 'none'}}
        />
      </div>

      <SceneTitle
        align="left"
        eyebrow={scene.eyebrow}
        headline={scene.headline}
        style={{position: 'absolute', left: 74, top: 78, ...slideUp(frame, 0, 34, 24)}}
      />

      <div
        style={{
          position: 'absolute',
          left: 74,
          top: 330,
          width: 820,
          ...scaleIn(frame, fps, 18, 0.94),
        }}
      >
        <BrowserFrame contentStyle={{height: 612}} url="localbiz.ai/#demo">
          <ScreenshotCard
            alt="Interactive demo section"
            borderRadius={0}
            fit="cover"
            scale={1.02}
            shadow={false}
            src={screenshots.demo}
          />
        </BrowserFrame>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 64,
          top: 388,
          width: 255,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {scene.callouts.map((callout, index) => (
          <div
            key={callout}
            style={{
              opacity: fadeIn(frame, stagger(index, 9, 50), 18),
              transform: `translateX(${interpolate(
                fadeIn(frame, stagger(index, 9, 50), 18),
                [0, 1],
                [34, 0]
              )}px)`,
            }}
          >
            <FeaturePill tone={index % 2 === 0 ? 'blue' : 'light'}>{callout}</FeaturePill>
          </div>
        ))}
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
