import { Easing, interpolate } from 'remotion';

export function progressInRange(
  frame: number,
  startFrame: number,
  endFrame: number,
  easing = Easing.inOut(Easing.cubic)
): number {
  return interpolate(frame, [startFrame, Math.max(startFrame + 1, endFrame)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}

export function springPop(
  frame: number,
  startFrame: number,
  duration = 12,
  overshoot = 1.45
): number {
  return interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(overshoot)),
  });
}

export function easeOutCubic(
  frame: number,
  startFrame: number,
  duration: number,
  fromVal: number,
  toVal: number
): number {
  const p = progressInRange(frame, startFrame, startFrame + duration, Easing.out(Easing.cubic));
  return fromVal + (toVal - fromVal) * p;
}

export function countUp(
  frame: number,
  startFrame: number,
  duration: number,
  target: number
): number {
  const p = progressInRange(frame, startFrame, startFrame + duration, Easing.out(Easing.cubic));
  return target * p;
}

export function stagger(
  frame: number,
  index: number,
  stepFrames = 6,
  startFrame = 0,
  duration = 12
): number {
  return progressInRange(
    frame,
    startFrame + index * stepFrames,
    startFrame + index * stepFrames + duration,
    Easing.out(Easing.cubic)
  );
}

export function pulseWave(
  frame: number,
  periodFrames = 30,
  minVal = 0.35,
  maxVal = 1.0,
  phaseOffset = 0
): number {
  const wave = 0.5 + 0.5 * Math.sin(((frame + phaseOffset) / Math.max(1, periodFrames)) * Math.PI * 2);
  return minVal + (maxVal - minVal) * wave;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}
