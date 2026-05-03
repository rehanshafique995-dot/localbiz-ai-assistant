import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserFrame} from '../components/BrowserFrame';
import {Caption} from '../components/Caption';
import {ChatBubble} from '../components/ChatBubble';
import {FeaturePill} from '../components/FeaturePill';
import {SceneTitle} from '../components/SceneTitle';
import {ScreenshotCard} from '../components/ScreenshotCard';
import {productCopy} from '../data/copy';
import {colors, pageStyle} from '../styles/theme';
import {screenshots} from '../utils/assets';
import {fadeIn, scaleIn, slideUp, stagger} from '../utils/animation';

export const ChatBrainScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = productCopy.scenes.chatBrain;

  const bubbleStyle = (start: number, direction: 'left' | 'right') => {
    const progress = fadeIn(frame, start, 18);
    const offset = interpolate(progress, [0, 1], [direction === 'left' ? -42 : 42, 0]);
    return {
      opacity: progress,
      transform: `translateX(${offset}px)`,
    };
  };

  return (
    <AbsoluteFill style={pageStyle}>
      <SceneTitle
        align="left"
        eyebrow={scene.eyebrow}
        headline={scene.headline}
        style={{position: 'absolute', left: 72, top: 70, ...slideUp(frame, 0, 34, 22)}}
      />

      <div
        style={{
          position: 'absolute',
          left: 58,
          top: 292,
          width: 500,
          ...scaleIn(frame, fps, 8, 0.94),
        }}
      >
        <BrowserFrame
          contentStyle={{
            height: 620,
            padding: 22,
            background: 'linear-gradient(180deg, #F8FAFC, #EFF6FF)',
          }}
          title="Tablet preview"
          url="localbiz.ai/chat"
        >
          <ScreenshotCard
            alt="LocalBiz chat card"
            borderRadius={28}
            fit="contain"
            scale={1}
            shadow={false}
            src={screenshots.chatCard}
            style={{
              background: '#FFFFFF',
              border: '1px solid rgba(203,213,225,0.9)',
              boxShadow: '0 20px 54px rgba(15,23,42,0.12)',
            }}
          />
        </BrowserFrame>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 56,
          top: 292,
          width: 448,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={bubbleStyle(18, 'right')}>
          <ChatBubble role="user">What services are available?</ChatBubble>
        </div>
        <div style={bubbleStyle(48, 'left')}>
          <ChatBubble metadata={scene.metadata} role="assistant">
            Royal Dental Clinic offers consultation, teeth cleaning, fillings, whitening, and braces.
          </ChatBubble>
        </div>
        <div style={bubbleStyle(92, 'right')}>
          <ChatBubble role="user">Where are you located?</ChatBubble>
        </div>
        <div style={bubbleStyle(122, 'left')}>
          <ChatBubble role="assistant">
            Royal Dental Clinic is located at Main Commercial Area, Sialkot.
          </ChatBubble>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 98,
          right: 98,
          top: 1022,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
        }}
      >
        {scene.pipeline.map((step, index) => (
          <div
            key={step}
            style={{
              opacity: fadeIn(frame, stagger(index, 9, 156), 16),
              display: 'grid',
              gridTemplateColumns: '42px 1fr',
              alignItems: 'center',
              gap: 10,
              minHeight: 70,
              borderRadius: 22,
              padding: '0 14px',
              background: '#FFFFFF',
              border: `1px solid ${colors.border}`,
              boxShadow: '0 12px 30px rgba(15,23,42,0.08)',
            }}
          >
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: 999,
                display: 'grid',
                placeItems: 'center',
                background: colors.blue,
                color: '#FFFFFF',
                fontWeight: 950,
                fontSize: 18,
              }}
            >
              {index + 1}
            </span>
            <strong style={{fontSize: 20, color: colors.navy}}>{step}</strong>
          </div>
        ))}
      </div>

      <div style={{position: 'absolute', right: 78, top: 88, opacity: fadeIn(frame, 142, 20)}}>
        <FeaturePill tone="green">Structured response metadata</FeaturePill>
      </div>

      <Caption>{scene.caption}</Caption>
    </AbsoluteFill>
  );
};
