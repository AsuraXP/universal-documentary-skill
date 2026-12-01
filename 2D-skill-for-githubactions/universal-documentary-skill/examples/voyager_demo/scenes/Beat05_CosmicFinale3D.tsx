import React, { useMemo } from 'react';
import {
  InkedBox,
  InkedCylinder,
  makeProceduralTexture,
  ParabolicDish,
  SafeThreeCanvas,
  SplineCameraRig,
  Starfield3D,
} from '../three/ThreeHelpers';
import { TitleOverlay, VignetteOverlay } from '../ui/Overlays';
import { progressInRange } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';

export const Beat05_CosmicFinale3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat5_finale3d', 95);
  const t = progressInRange(localFrame, 0, durationFrames);
  const ringPhase = (localFrame * 0.25) % 9.5;
  const subFade = progressInRange(localFrame, Math.round(durationFrames * 0.34), Math.round(durationFrames * 0.58));

  // Dish interior concentric panel texture
  const dishTex = useMemo(
    () =>
      makeProceduralTexture((ctx, w, h) => {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        for (let x = 0; x < w; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 24; y < h; y += 36) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }, 256, 256),
    []
  );

  // Distant desert mesa silhouettes around perimeter
  const mesas = useMemo(
    () => [
      { pos: [-22, 0.8, -28] as [number, number, number], size: [16, 2.2, 6] as [number, number, number] },
      { pos: [18, 0.6, -32] as [number, number, number], size: [18, 1.8, 7] as [number, number, number] },
      { pos: [-4, 0.4, -36] as [number, number, number], size: [22, 1.3, 6] as [number, number, number] },
    ],
    []
  );

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', backgroundColor: '#070C18' }}>
      <SafeThreeCanvas fov={46} bgColor="#081122" fogColor="#0A162B" fogNear={28} fogFar={92}>
        <ambientLight intensity={0.92} />
        <directionalLight position={[-8, 10, 8]} intensity={1.45} color="#7DD3FC" />
        <directionalLight position={[7, 5, 8]} intensity={1.15} color="#FDE68A" />
        <pointLight position={[0, 1.8, 4.2]} intensity={1.8} distance={14} color="#F59E0B" />

        {/* Smooth pullback keeping 70m dish cleanly below upper sky title */}
        <SplineCameraRig
          t={t}
          posPoints={[
            [1.3, 3.1, 7.6],
            [2.9, 4.5, 12.6],
            [5.2, 6.4, 18.6],
          ]}
          lookPoints={[
            [0, 2.2, 0],
            [0, 3.3, -1],
            [0, 4.7, -2],
          ]}
        />

        <Starfield3D count={175} yRange={[4.0, 32]} minRadius={42} maxRadius={78} zOffset={-24} frame={localFrame} />

        {/* Distant Voyager 1 Beacon Star high in deep space */}
        <group position={[1.4, 11.2, -16]}>
          <mesh>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={0.28} />
          </mesh>
        </group>

        {/* Desert Horizon Ground Plane + Subtle Twilight Glow Band + Mesa Ridges */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
          <planeGeometry args={[140, 140]} />
          <meshStandardMaterial color="#182236" roughness={0.94} />
        </mesh>
        <mesh position={[0, 1.2, -38]}>
          <planeGeometry args={[120, 4.5]} />
          <meshBasicMaterial color="#1E3A5F" transparent opacity={0.45} />
        </mesh>
        {mesas.map((m, idx) => (
          <mesh key={idx} position={m.pos}>
            <boxGeometry args={m.size} />
            <meshStandardMaterial color="#0D1422" roughness={0.95} />
          </mesh>
        ))}

        {/* DETAILED 3D 70-METER DEEP SPACE NETWORK DISH */}
        <group position={[0, -0.45, 0]} scale={0.84}>
          {/* Octagonal Concrete Pedestal Base & Rotating Azimuth Turret */}
          <InkedCylinder args={[1.25, 1.48, 0.75, 8]} position={[0, 0.37, 0]} color="#334155" />
          <InkedCylinder args={[0.92, 1.12, 1.05, 16]} position={[0, 1.25, 0]} color="#1E293B" />

          {/* Dual Elevation Yoke Arms & Bull Gear */}
          <InkedBox args={[0.24, 0.85, 0.45]} position={[-0.78, 1.95, 0]} color="#475569" />
          <InkedBox args={[0.24, 0.85, 0.45]} position={[0.78, 1.95, 0]} color="#475569" />
          <InkedCylinder args={[0.62, 0.62, 0.16, 18]} position={[0, 2.05, 0]} rotation={[0, 0, Math.PI / 2]} color="#64748B" />

          {/* Tilted 70m Parabolic Dish + Quadripod Feed Tower */}
          <group position={[0, 2.15, 0]} rotation={[-0.24, 0.28, 0]}>
            <ParabolicDish
              radius={3.15}
              depth={0.92}
              thickness={0.12}
              segments={36}
              position={[0, 0.18, 0]}
              color="#E2E8F0"
              backColor="#475569"
              edgeColor="#0F172A"
              map={dishTex}
            />
            {/* Quadripod Feed Struts */}
            {[0, 1.57, 3.14, 4.71].map((ang, i) => (
              <InkedBox
                key={i}
                args={[0.07, 2.55, 0.07]}
                position={[Math.cos(ang) * 0.92, 1.45, Math.sin(ang) * 0.92]}
                rotation={[Math.sin(ang) * 0.35, 0, -Math.cos(ang) * 0.35]}
                color="#94A3B8"
              />
            ))}
            {/* Cryogenic Cassegrain Sub-Reflector & Glowing Feed Cone */}
            <InkedCylinder args={[0.42, 0.22, 0.36, 16]} position={[0, 2.58, 0]} color="#334155" />
            <InkedBox
              args={[0.38, 0.24, 0.38]}
              position={[0, 2.75, 0]}
              color="#38BDF8"
              emissive="#38BDF8"
              emissiveIntensity={0.65}
            />

            {/* Radio Signal Pulses Rising Gracefully Below Title Zone */}
            {[0, 1, 2].map((i) => {
              const dist = ((ringPhase * 0.72 + i * 1.9) % 5.6) + 2.9;
              return (
                <mesh key={i} position={[0, dist, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.45 + dist * 0.2, 0.036, 10, 32]} />
                  <meshBasicMaterial color="#38BDF8" transparent opacity={Math.max(0.05, 1 - (dist - 2.5) / 6.2)} />
                </mesh>
              );
            })}
          </group>
        </group>
      </SafeThreeCanvas>

      {/* Bold 2D Kinetic Typography Cleanly Framed in Upper Sky */}
      <TitleOverlay
        lines={[
          { text: 'WHISPERS' },
          { text: 'ACROSS' },
          { text: 'THE VOID', accent: true },
        ]}
        localFrame={localFrame}
        startFrame={8}
        top={42}
        accentColor="#38BDF8"
        baseColor="#F8FAFC"
        fontFamily="'Barlow Condensed', sans-serif"
      />

      {/* Sleek Mission Footer Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 44,
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: subFade,
          padding: '10px 28px',
          backgroundColor: 'rgba(8, 15, 30, 0.85)',
          border: '1.5px solid rgba(56, 189, 248, 0.45)',
          borderRadius: 999,
          fontFamily: "'Barlow Condensed', sans-serif",
          fontWeight: 700,
          fontSize: 26,
          color: '#E2E8F0',
          letterSpacing: '0.09em',
        }}
      >
        VOYAGER 1 · ONE LIGHT-DAY FROM EARTH · 1977 — 2026
      </div>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
