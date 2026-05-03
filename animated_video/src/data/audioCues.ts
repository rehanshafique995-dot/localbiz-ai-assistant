export type AudioFileKey =
  | 'background'
  | 'voiceover'
  | 'click'
  | 'pop'
  | 'whoosh'
  | 'message'
  | 'typing'
  | 'success';

export type SoundCue = {
  id: string;
  file: Exclude<AudioFileKey, 'background' | 'voiceover'>;
  frame: number;
  durationInFrames: number;
  volume: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
};

export const audioFiles: Record<AudioFileKey, {src: string; enabled: boolean}> = {
  background: {src: '/audio/background.mp3', enabled: true},
  voiceover: {src: '/audio/voiceover.mp3', enabled: false},
  click: {src: '/audio/click.mp3', enabled: true},
  pop: {src: '/audio/pop.mp3', enabled: true},
  whoosh: {src: '/audio/whoosh.mp3', enabled: true},
  message: {src: '/audio/message.mp3', enabled: true},
  typing: {src: '/audio/typing.mp3', enabled: true},
  success: {src: '/audio/success.mp3', enabled: true},
};

export const audioMix = {
  enabled: true,
  durationInFrames: 1350,
  musicBaseVolume: 0.14,
  musicDuckedVolume: 0.095,
  voiceoverVolume: 0.9,
  musicFadeInFrames: 45,
  musicFadeOutStart: 1290,
  musicFadeOutEnd: 1350,
};

export const soundCues: SoundCue[] = [
  {id: 'hook-chip-1', file: 'pop', frame: 22, durationInFrames: 18, volume: 0.12},
  {id: 'hook-chip-2', file: 'pop', frame: 34, durationInFrames: 18, volume: 0.1},
  {id: 'hook-chip-3', file: 'pop', frame: 50, durationInFrames: 18, volume: 0.1},

  {id: 'reveal-whoosh', file: 'whoosh', frame: 120, durationInFrames: 34, volume: 0.16},
  {id: 'reveal-industry-clicks', file: 'click', frame: 168, durationInFrames: 10, volume: 0.08},
  {id: 'reveal-industry-pop', file: 'pop', frame: 198, durationInFrames: 16, volume: 0.09},

  {id: 'overview-card-in', file: 'whoosh', frame: 278, durationInFrames: 34, volume: 0.13},
  {id: 'overview-callout-1', file: 'pop', frame: 322, durationInFrames: 16, volume: 0.08},
  {id: 'overview-callout-2', file: 'pop', frame: 350, durationInFrames: 16, volume: 0.075},
  {id: 'overview-callout-3', file: 'pop', frame: 380, durationInFrames: 16, volume: 0.075},

  {id: 'chat-scene-in', file: 'whoosh', frame: 480, durationInFrames: 34, volume: 0.13},
  {id: 'chat-user-1', file: 'message', frame: 508, durationInFrames: 18, volume: 0.11},
  {id: 'chat-typing-1', file: 'typing', frame: 536, durationInFrames: 10, volume: 0.055},
  {id: 'chat-assistant-1', file: 'message', frame: 554, durationInFrames: 18, volume: 0.095},
  {id: 'chat-metadata', file: 'pop', frame: 592, durationInFrames: 16, volume: 0.08},
  {id: 'chat-user-2', file: 'message', frame: 622, durationInFrames: 18, volume: 0.105},
  {id: 'chat-typing-2', file: 'typing', frame: 646, durationInFrames: 10, volume: 0.05},
  {id: 'chat-assistant-2', file: 'message', frame: 668, durationInFrames: 18, volume: 0.09},
  {id: 'chat-pipeline', file: 'pop', frame: 704, durationInFrames: 16, volume: 0.075},

  {id: 'config-scene-in', file: 'whoosh', frame: 750, durationInFrames: 34, volume: 0.12},
  {id: 'config-tone', file: 'click', frame: 792, durationInFrames: 10, volume: 0.07},
  {id: 'config-theme', file: 'click', frame: 816, durationInFrames: 10, volume: 0.07},
  {id: 'config-notes', file: 'pop', frame: 846, durationInFrames: 16, volume: 0.085},
  {id: 'config-export', file: 'click', frame: 888, durationInFrames: 10, volume: 0.07},

  {id: 'proof-scene-in', file: 'whoosh', frame: 930, durationInFrames: 34, volume: 0.12},
  {id: 'proof-card-1', file: 'pop', frame: 966, durationInFrames: 16, volume: 0.075},
  {id: 'proof-card-2', file: 'pop', frame: 996, durationInFrames: 16, volume: 0.075},
  {id: 'proof-card-3', file: 'pop', frame: 1028, durationInFrames: 16, volume: 0.075},

  {id: 'scope-scene-in', file: 'whoosh', frame: 1110, durationInFrames: 34, volume: 0.1},
  {id: 'scope-trust-1', file: 'pop', frame: 1146, durationInFrames: 16, volume: 0.075},
  {id: 'scope-trust-2', file: 'pop', frame: 1172, durationInFrames: 16, volume: 0.07},

  {id: 'final-scene-in', file: 'whoosh', frame: 1230, durationInFrames: 40, volume: 0.14},
  {id: 'final-stack', file: 'pop', frame: 1272, durationInFrames: 16, volume: 0.08},
  {id: 'final-builders', file: 'success', frame: 1310, durationInFrames: 42, volume: 0.18},
];
