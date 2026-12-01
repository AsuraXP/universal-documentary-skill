import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import { Beat01_Voyager3D } from './scenes/Beat01_Voyager3D';
import { Beat02_SignalPhysics } from './scenes/Beat02_SignalPhysics';
import { Beat03_DSNWorldMap } from './scenes/Beat03_DSNWorldMap';
import { Beat04_ControlRoom } from './scenes/Beat04_ControlRoom';
import { Beat05_CosmicFinale3D } from './scenes/Beat05_CosmicFinale3D';
import audioPlan from './audio_plan.json';
import timingsJson from './timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

const Seq: React.FC<{ children: (localFrame: number) => React.ReactNode }> = ({ children }) => {
  const lf = useCurrentFrame();
  return <>{children(lf)}</>;
};

const byId = (id: string, fallbackFrom: number, fallbackDur: number) => {
  const found = audioPlan.beats.find((b) => b.id === id);
  return {
    from: found?.fromFrame ?? fallbackFrom,
    durationInFrames: found?.durationFrames ?? fallbackDur,
  };
};

export const MainVideo: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const l = timings.loudnessPerFrame;
  const b1 = byId('beat1_voyager3d', 0, 106);
  const b2 = byId('beat2_physics', 106, 93);
  const b3 = byId('beat3_dsn_map', 199, 80);
  const b4 = byId('beat4_control', 279, 72);
  const b5 = byId('beat5_finale3d', 351, 95);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#070B14', position: 'relative' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('audio_mix.wav')} />

      <Sequence from={b1.from} durationInFrames={b1.durationInFrames}>
        <Seq>{(lf) => <Beat01_Voyager3D localFrame={lf} />}</Seq>
      </Sequence>

      <Sequence from={b2.from} durationInFrames={b2.durationInFrames}>
        <Seq>{(lf) => <Beat02_SignalPhysics localFrame={lf} />}</Seq>
      </Sequence>

      <Sequence from={b3.from} durationInFrames={b3.durationInFrames}>
        <Seq>{(lf) => <Beat03_DSNWorldMap localFrame={lf} />}</Seq>
      </Sequence>

      <Sequence from={b4.from} durationInFrames={b4.durationInFrames}>
        <Seq>{(lf) => <Beat04_ControlRoom localFrame={lf} globalFrame={globalFrame} loudnessPerFrame={l} />}</Seq>
      </Sequence>

      <Sequence from={b5.from} durationInFrames={b5.durationInFrames}>
        <Seq>{(lf) => <Beat05_CosmicFinale3D localFrame={lf} />}</Seq>
      </Sequence>
    </div>
  );
};
