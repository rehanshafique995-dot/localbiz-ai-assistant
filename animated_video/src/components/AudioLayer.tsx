import {Audio, interpolate, staticFile} from 'remotion';
import {audioFiles, audioMix, soundCues} from '../data/audioCues';
import {SoundEffect} from './SoundEffect';

const assetPath = (src: string) => staticFile(src.replace(/^\/+/, ''));

const musicVolume = (frame: number) => {
  const baseVolume = interpolate(
    frame,
    [0, audioMix.musicFadeInFrames, audioMix.musicFadeOutStart, audioMix.musicFadeOutEnd],
    [0, audioMix.musicBaseVolume, audioMix.musicBaseVolume, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  if (!audioFiles.voiceover.enabled) {
    return baseVolume;
  }

  return Math.min(baseVolume, audioMix.musicDuckedVolume);
};

export const AudioLayer = () => {
  if (!audioMix.enabled) {
    return null;
  }

  return (
    <>
      {audioFiles.background.enabled && (
        <Audio src={assetPath(audioFiles.background.src)} volume={musicVolume} />
      )}

      {audioFiles.voiceover.enabled && (
        <Audio
          src={assetPath(audioFiles.voiceover.src)}
          volume={() => audioMix.voiceoverVolume}
        />
      )}

      {soundCues.map((cue) => (
        <SoundEffect cue={cue} key={cue.id} />
      ))}
    </>
  );
};
