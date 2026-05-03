import {Easing, interpolate, spring} from 'remotion';

export const frameRangeProgress = (
  frame: number,
  start: number,
  duration: number
) => {
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
};

export const fadeIn = (frame: number, start = 0, duration = 18) => {
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const slideUp = (
  frame: number,
  start = 0,
  distance = 42,
  duration = 24
) => {
  const progress = frameRangeProgress(frame, start, duration);
  return {
    opacity: progress,
    transform: `translateY(${(1 - progress) * distance}px)`,
  };
};

export const scaleIn = (
  frame: number,
  fps: number,
  start = 0,
  from = 0.94
) => {
  const value = spring({
    frame: Math.max(0, frame - start),
    fps,
    config: {
      damping: 18,
      stiffness: 95,
      mass: 0.75,
    },
  });
  return {
    opacity: interpolate(value, [0, 1], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    transform: `scale(${interpolate(value, [0, 1], [from, 1])})`,
  };
};

export const stagger = (index: number, gap = 8, base = 0) => base + index * gap;

export const gentleFloat = (
  frame: number,
  amplitude = 10,
  speed = 0.04,
  phase = 0
) => {
  return Math.sin(frame * speed + phase) * amplitude;
};
