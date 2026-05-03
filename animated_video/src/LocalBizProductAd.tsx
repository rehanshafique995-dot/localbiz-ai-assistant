import {AbsoluteFill, Sequence} from 'remotion';
import {AudioLayer} from './components/AudioLayer';
import {ConfigurationScene} from './scenes/ConfigurationScene';
import {FinalCtaScene} from './scenes/FinalCtaScene';
import {HookScene} from './scenes/HookScene';
import {ProductOverviewScene} from './scenes/ProductOverviewScene';
import {ProductRevealScene} from './scenes/ProductRevealScene';
import {ChatBrainScene} from './scenes/ChatBrainScene';
import {ProofScene} from './scenes/ProofScene';
import {ScopeScene} from './scenes/ScopeScene';

export const LocalBizProductAd = () => {
  return (
    <AbsoluteFill style={{background: '#F8FAFC'}}>
      <AudioLayer />

      <Sequence durationInFrames={120} from={0}>
        <HookScene />
      </Sequence>
      <Sequence durationInFrames={150} from={120}>
        <ProductRevealScene />
      </Sequence>
      <Sequence durationInFrames={210} from={270}>
        <ProductOverviewScene />
      </Sequence>
      <Sequence durationInFrames={270} from={480}>
        <ChatBrainScene />
      </Sequence>
      <Sequence durationInFrames={180} from={750}>
        <ConfigurationScene />
      </Sequence>
      <Sequence durationInFrames={180} from={930}>
        <ProofScene />
      </Sequence>
      <Sequence durationInFrames={120} from={1110}>
        <ScopeScene />
      </Sequence>
      <Sequence durationInFrames={120} from={1230}>
        <FinalCtaScene />
      </Sequence>
    </AbsoluteFill>
  );
};
