import timingsJson from '../timings.json';

export interface BeatTiming {
  id: string;
  fromFrame: number;
  durationFrames: number;
  speech_start: number;
  speech_end: number;
  slot_end: number;
  speechStartFrame?: number;
  speechEndFrame?: number;
  speechStartLocalFrame?: number;
  speechEndLocalFrame?: number;
  words?: string;
}

const timings = timingsJson as {
  fps: number;
  durationSeconds: number;
  totalFrames: number;
  beats: BeatTiming[];
  loudnessPerFrame: number[];
};

export function getBeatTiming(beatId: string, fallbackDuration = 90) {
  const fps = timings.fps || 30;
  const found = timings.beats?.find((b) => b.id === beatId);
  const durationFrames = found?.durationFrames ?? fallbackDuration;
  const speechStartLocalFrame =
    found?.speechStartLocalFrame ??
    Math.round(((found?.speech_start ?? 0) * fps) - (found?.fromFrame ?? 0));
  const speechEndLocalFrame =
    found?.speechEndLocalFrame ??
    Math.round(((found?.speech_end ?? 0) * fps) - (found?.fromFrame ?? 0));
  return {
    fps,
    fromFrame: found?.fromFrame ?? 0,
    durationFrames,
    speechStartLocalFrame: Math.max(0, speechStartLocalFrame),
    speechEndLocalFrame: Math.max(0, speechEndLocalFrame),
  };
}

export function beatProgress(localFrame: number, beatId: string, fallbackDuration = 90): number {
  const { durationFrames } = getBeatTiming(beatId, fallbackDuration);
  return Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
}
