import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {audioFiles, type SoundCue} from '../data/audioCues';

const assetPath = (src: string) => staticFile(src.replace(/^\/+/, ''));

export const SoundEffect = ({cue}: {cue: SoundCue}) => {
  const file = audioFiles[cue.file];

  if (!file?.enabled) {
    return null;
  }

  const fadeInFrames = cue.fadeInFrames ?? Math.min(4, cue.durationInFrames / 3);
  const fadeOutFrames = cue.fadeOutFrames ?? Math.min(8, cue.durationInFrames / 2);
  const fadeOutStart = Math.max(0, cue.durationInFrames - fadeOutFrames);

  return (
    <Sequence durationInFrames={cue.durationInFrames} from={cue.frame}>
      <Audio
        src={assetPath(file.src)}
        volume={(frame) => {
          const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fadeOut = interpolate(frame, [fadeOutStart, cue.durationInFrames], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return cue.volume * Math.min(fadeIn, fadeOut);
        }}
      />
    </Sequence>
  );
};
