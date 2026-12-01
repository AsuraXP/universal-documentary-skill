import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import audioPlan from './audio_plan.json';

const totalFrames = audioPlan.beats.reduce(
  (acc, b) => Math.max(acc, b.fromFrame + b.durationFrames),
  405
);

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MainVideo"
    component={MainVideo}
    durationInFrames={totalFrames}
    fps={audioPlan.fps || 30}
    width={audioPlan.width || 1920}
    height={audioPlan.height || 1080}
  />
);
