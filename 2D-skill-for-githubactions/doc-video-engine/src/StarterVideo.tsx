import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import { SafeThreeCanvas, SplineCameraRig } from './three/ThreeHelpers';

/**
 * Blank neutral starter demonstrating clean 2D + 3D composition wiring.
 * Replace this composition with bespoke story-authored scenes in src/scenes/.
 */
export const StarterVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.min(1, frame / 60);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', backgroundColor: '#11161F' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('audio_mix.wav')} />
      <SafeThreeCanvas bgColor="#11161F">
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 6, 4]} intensity={1.1} />
        <SplineCameraRig t={t} posPoints={[[0, 1.5, 5], [1.2, 1.6, 3.6]]} lookPoints={[[0, 0.8, 0], [0, 0.8, 0]]} />
        <mesh position={[0, 0.8, 0]} rotation={[0.2, frame * 0.04, 0]}>
          <boxGeometry args={[1.2, 1.2, 1.2]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.5} />
        </mesh>
      </SafeThreeCanvas>
    </div>
  );
};
