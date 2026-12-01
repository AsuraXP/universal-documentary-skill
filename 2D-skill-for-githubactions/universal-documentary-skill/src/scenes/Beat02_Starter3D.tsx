import React from 'react';
import {
  InkedBox,
  OrbitRing3D,
  ProceduralTerrain3D,
  SafeThreeCanvas,
  SplineCameraRig,
  Starfield3D,
} from '../three/ThreeHelpers';
import { VignetteOverlay } from '../ui/Overlays';
import { progressInRange } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';

export const Beat02_Starter3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat2_starter_3d', 90);
  const t = progressInRange(localFrame, 0, durationFrames);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#0A101D', position: 'relative', overflow: 'hidden' }}>
      <SafeThreeCanvas bgColor="#0A101D" fogColor="#0A101D" fogNear={14} fogFar={52}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[6, 10, 8]} intensity={1.35} color="#F8FAFC" />
        <pointLight position={[-4, 3, 2]} intensity={1.4} color="#38BDF8" />

        <SplineCameraRig
          t={t}
          posPoints={[
            [-5.2, 3.4, 8.2],
            [0.0, 2.8, 6.4],
            [4.8, 3.6, 7.6],
          ]}
          lookPoints={[
            [0, 0.9, 0],
            [0, 1.0, 0],
            [0, 0.9, 0],
          ]}
        />

        <Starfield3D count={110} minRadius={18} maxRadius={46} frame={localFrame} />
        <ProceduralTerrain3D
          width={24}
          depth={24}
          segments={20}
          position={[0, -1.2, 0]}
          color="#1E293B"
          wireColor="#38BDF8"
          heightFn={(x, z) => Math.sin(x * 0.45) * Math.cos(z * 0.45) * 0.75}
        />

        <group position={[0, 1.1, 0]} rotation={[0.18, localFrame * 0.03, 0]}>
          <InkedBox args={[1.6, 1.6, 1.6]} color="#38BDF8" edgeColor="#090D16" roughness={0.35} metalness={0.3} />
          <OrbitRing3D radius={2.4} tube={0.04} color="#F5C43D" rotation={[Math.PI * 0.42, 0.25, 0]} />
          <OrbitRing3D radius={3.1} tube={0.03} color="#38BDF8" rotation={[-Math.PI * 0.35, -0.4, 0.2]} opacity={0.55} />
        </group>
      </SafeThreeCanvas>

      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 110,
          fontFamily: "'TechMono', monospace",
          fontWeight: 700,
          fontSize: 24,
          color: '#F5C43D',
          letterSpacing: '0.1em',
          pointerEvents: 'none',
        }}
      >
        TARGETED 3D STAGE // WEBGL + INKED GEOMETRY
      </div>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
