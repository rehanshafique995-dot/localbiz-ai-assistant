import {Composition, registerRoot} from 'remotion';
import {LocalBizProductAd} from './LocalBizProductAd';
import {LocalBizProductAdSquare} from './LocalBizProductAdSquare';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        component={LocalBizProductAd}
        durationInFrames={1350}
        fps={30}
        height={1350}
        id="LocalBizProductAd"
        width={1080}
      />

      <Composition
        component={LocalBizProductAdSquare}
        durationInFrames={1350}
        fps={30}
        height={1080}
        id="LocalBizProductAdSquare"
        width={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
