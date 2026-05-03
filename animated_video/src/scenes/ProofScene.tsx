import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Caption} from '../components/Caption';
import {FeaturePill} from '../components/FeaturePill';
import {SceneTitle} from '../components/SceneTitle';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {pageStyle} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, slideUp, stagger} from '../utils/animation';

const proofCards = [
  {src: screenshots.portfolioA, alt: 'Portfolio screenshot A', x: 120, y: 342, rotate: -5, z: 1},
  {src: screenshots.portfolioB, alt: 'Portfolio screenshot B', x: 314, y: 386, rotate: 5, z: 2},
  {src: screenshots.features, alt: 'Feature system section', x: 540, y: 342, rotate: -2, z: 3},
  {src: screenshots.setup, alt: 'Setup flow section', x: 206, y: 654, rotate: 4, z: 4},
  {src: screenshots.theme, alt: 'Theme playground section', x: 480, y: 690, rotate: -4, z: 5},
];

export const ProofScene = () => {
  const frame = useCurrentFrame();
  const scene = productCopy.scenes.proof;

  return (
    <AbsoluteFill style={pageStyle}>
      <SceneTitle
        eyebrow={scene.eyebrow}
        headline={scene.headline}
        style={{position: 'absolute', left: 82, right: 82, top: 76, ...slideUp(frame, 0, 34, 24)}}
      />

      {proofCards.map((card, index) => {
        const progress = fadeIn(frame, stagger(index, 10, 34), 18);
        const lift = interpolate(progress, [0, 1], [48, 0]);
        const zoom = interpolate(frame, [100, 180], [1, 1.025], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={card.alt}
            style={{
              position: 'absolute',
              left: card.x,
              top: card.y + lift,
              width: 394,
              height: 246,
              opacity: progress,
              zIndex: card.z,
              transform: `rotate(${card.rotate}deg) scale(${zoom})`,
            }}
          >
            <ScreenshotCard alt={card.alt} fit="cover" scale={1.02} src={card.src} />
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 970,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {scene.badges.map((badge, index) => (
          <div key={badge} style={{opacity: fadeIn(frame, stagger(index, 6, 112), 16)}}>
            <FeaturePill tone={index % 2 === 0 ? 'blue' : 'light'}>{badge}</FeaturePill>
          </div>
        ))}
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
