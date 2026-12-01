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
import { VignetteOverlay } from '../ui/Overlays';
import { progressInRange, pulseWave } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';

export const Beat01_Voyager3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat1_voyager3d', 106);
  const t = progressInRange(localFrame, 0, durationFrames);

  // Crinkled Kapton gold thermal blanket + dark instrument louver procedural texture
  const foilTex = useMemo(
    () =>
      makeProceduralTexture((ctx, w, h) => {
        ctx.fillStyle = '#D9A326';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#EAB83E' : '#B78114';
          ctx.fillRect((i * 31) % w, (i * 19) % h, 28, 28);
        }
        ctx.strokeStyle = '#7A5409';
        ctx.lineWidth = 3;
        for (let i = 0; i < 16; i++) {
          ctx.beginPath();
          ctx.moveTo(0, i * 16);
          ctx.lineTo(w, i * 16 + ((i % 2) * 14 - 7));
          ctx.stroke();
        }
        // Dark attitude-control louver panels
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(48, 86, 62, 84);
        ctx.fillRect(156, 86, 62, 84);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        for (let y = 94; y < 168; y += 10) {
          ctx.beginPath();
          ctx.moveTo(52, y);
          ctx.lineTo(106, y);
          ctx.moveTo(160, y);
          ctx.lineTo(214, y);
          ctx.stroke();
        }
      }, 256, 256),
    []
  );

  // Dish interior radial panel seams & concentric ribs
  const dishTex = useMemo(
    () =>
      makeProceduralTexture((ctx, w, h) => {
        ctx.fillStyle = '#EEF2F7';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < w; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        ctx.strokeStyle = '#94A3B8';
        for (let y = 32; y < h; y += 44) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }, 256, 256),
    []
  );

  // Etched Golden Record groove + pulsar diagram texture
  const recordTex = useMemo(
    () =>
      makeProceduralTexture((ctx, w, h) => {
        ctx.fillStyle = '#EAB308';
        ctx.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        ctx.strokeStyle = '#854D0E';
        ctx.lineWidth = 2;
        for (let r = 22; r < 118; r += 8) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Pulsar burst lines
        ctx.strokeStyle = '#713F12';
        ctx.lineWidth = 3;
        for (let i = 0; i < 12; i++) {
          const ang = i * (Math.PI / 6);
          ctx.beginPath();
          ctx.moveTo(cx - 24, cy + 16);
          ctx.lineTo(cx - 24 + Math.cos(ang) * 44, cy + 16 + Math.sin(ang) * 44);
          ctx.stroke();
        }
      }, 256, 256),
    []
  );

  const probeYaw = 0.22 + localFrame * 0.005;
  const pulseZ = ((localFrame * 0.34) % 9.5) + 1.5;
  const beaconGlow = pulseWave(localFrame, 18, 0.4, 1.0);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', backgroundColor: '#060A13' }}>
      <SafeThreeCanvas fov={42} bgColor="#060A13" fogColor="#060A13" fogNear={35} fogFar={95}>
        <ambientLight intensity={0.78} />
        <directionalLight position={[11, 7, 9]} intensity={1.45} color="#FFF6DC" />
        <directionalLight position={[-9, -4, -5]} intensity={0.75} color="#38BDF8" />

        <SplineCameraRig
          t={t}
          posPoints={[
            [5.8, 1.5, 5.7],
            [3.1, 1.1, 6.4],
            [-0.4, 0.9, 5.9],
            [-3.1, 0.75, 5.3],
          ]}
          lookPoints={[
            [0.05, 0.15, -0.2],
            [0.0, 0.15, -0.2],
            [0.0, 0.12, -0.25],
            [-0.1, 0.1, -0.45],
          ]}
        />

        <Starfield3D count={160} frame={localFrame} />

        {/* Distant Pinpoint Home Sun Star + Subtle Corona Glow (173 AU away) */}
        <group position={[-14, 4.2, -26]}>
          <mesh>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.58, 16, 16]} />
            <meshBasicMaterial color="#FDE047" transparent opacity={0.22} />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.15, 16, 16]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0.07} />
          </mesh>
        </group>

        {/* VOYAGER 1 SPACECRAFT ASSEMBLY */}
        <group rotation={[0.14, probeYaw, -0.06]}>
          {/* True Concave 3.7m High-Gain Parabolic Dish */}
          <ParabolicDish
            radius={1.92}
            depth={0.56}
            thickness={0.08}
            position={[0, 0.45, -0.24]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#EEF2F7"
            backColor="#64748B"
            edgeColor="#1E293B"
            map={dishTex}
          />
          {/* Feed Horn Tripod Struts + Central Sub-Reflector */}
          {[0, 2.094, 4.188].map((ang, i) => (
            <InkedBox
              key={i}
              args={[0.048, 0.048, 1.52]}
              position={[Math.cos(ang) * 0.68, 0.45 + Math.sin(ang) * 0.68, 0.56]}
              rotation={[Math.sin(ang) * 0.42, -Math.cos(ang) * 0.42, 0]}
              color="#94A3B8"
            />
          ))}
          <InkedCylinder
            args={[0.22, 0.14, 0.24, 16]}
            position={[0, 0.45, 1.24]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#CBD5E1"
          />
          <mesh position={[0, 0.45, 1.38]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>

          {/* Decagonal Main Bus with Kapton Gold Thermal Foil & Louvers */}
          <InkedCylinder
            args={[0.96, 0.96, 0.58, 10]}
            position={[0, 0.45, -0.58]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#E8B838"
            map={foilTex}
          />
          {/* Electronics Ring Collar */}
          <InkedCylinder
            args={[0.72, 0.85, 0.22, 10]}
            position={[0, 0.45, -0.94]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#334155"
          />

          {/* Golden Record Disc Mounted on Bus Side */}
          <InkedCylinder
            args={[0.26, 0.26, 0.055, 22]}
            position={[0.94, 0.45, -0.58]}
            rotation={[0, 0, Math.PI / 2]}
            color="#F5C43D"
            map={recordTex}
          />

          {/* 3-Canister RTG Plutonium Power Boom (Left) */}
          <group position={[-1.85, 0.18, -0.62]} rotation={[0, 0.22, 0.12]}>
            <InkedBox args={[2.1, 0.11, 0.11]} position={[0.15, 0, 0]} color="#475569" />
            <InkedCylinder args={[0.19, 0.19, 1.35, 12]} position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#1E293B" />
            {/* Heat Radiator Fin Rings */}
            {[-1.35, -1.08, -0.82, -0.56].map((rx, idx) => (
              <InkedCylinder key={idx} args={[0.25, 0.25, 0.04, 10]} position={[rx, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#475569" />
            ))}
            <mesh position={[-1.58, 0, 0]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshBasicMaterial color="#F97316" />
            </mesh>
          </group>

          {/* Lattice Truss Magnetometer Boom (Right) */}
          <group position={[2.55, 0.55, -0.68]} rotation={[0, -0.1, 0.05]}>
            <InkedBox args={[4.2, 0.045, 0.045]} position={[0, 0.06, 0]} color="#94A3B8" />
            <InkedBox args={[4.2, 0.045, 0.045]} position={[0, -0.06, 0]} color="#94A3B8" />
            {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((bx, idx) => (
              <InkedBox key={idx} args={[0.04, 0.16, 0.04]} position={[bx, 0, 0]} color="#CBD5E1" />
            ))}
            <InkedCylinder args={[0.11, 0.11, 0.22, 10]} position={[2.15, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#E2E8F0" />
          </group>

          {/* Articulated Science Scan Platform + Optical Camera Lenses (Bottom) */}
          <InkedBox args={[0.11, 1.48, 0.11]} position={[0.18, -0.56, -0.52]} color="#64748B" />
          <group position={[0.28, -1.28, -0.40]} rotation={[0.15, -0.35, 0]}>
            <InkedBox args={[0.56, 0.36, 0.40]} color="#334155" />
            <InkedCylinder args={[0.11, 0.11, 0.22, 14]} position={[0.14, 0.04, 0.24]} rotation={[Math.PI / 2, 0, 0]} color="#CBD5E1" />
            <mesh position={[0.14, 0.04, 0.35]}>
              <cylinderGeometry args={[0.08, 0.08, 0.02, 14]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
            <InkedCylinder args={[0.075, 0.075, 0.18, 12]} position={[-0.14, -0.02, 0.22]} rotation={[Math.PI / 2, 0, 0]} color="#94A3B8" />
          </group>

          {/* Pulsing 22-Watt Cyan Telemetry Rings Shooting Toward Earth */}
          {[0, 1, 2, 3].map((ri) => {
            const z = ((pulseZ + ri * 2.4) % 9.5) + 1.45;
            const r = 0.24 + z * 0.19;
            return (
              <mesh key={ri} position={[0, 0.45, z]}>
                <torusGeometry args={[r, 0.028, 10, 32]} />
                <meshBasicMaterial color="#38BDF8" transparent opacity={Math.max(0.08, 1 - z / 11)} />
              </mesh>
            );
          })}
        </group>
      </SafeThreeCanvas>

      {/* Top-Left HUD Telemetry Badge */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 52,
          padding: '12px 24px',
          backgroundColor: 'rgba(10, 17, 30, 0.88)',
          borderLeft: '7px solid #38BDF8',
          borderTop: '1px solid rgba(56,189,248,0.35)',
          borderRight: '1px solid rgba(56,189,248,0.35)',
          borderBottom: '1px solid rgba(56,189,248,0.35)',
          fontFamily: "'Barlow Condensed', sans-serif",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 34, color: '#F8FAFC', letterSpacing: '0.07em' }}>
          VOYAGER 1 · INTERSTELLAR SPACE
        </div>
        <div style={{ fontWeight: 600, fontSize: 22, color: '#38BDF8', letterSpacing: '0.05em', marginTop: 2 }}>
          DIST: 25.9 BILLION KM · 1.00 LIGHT-DAY FROM EARTH
        </div>
      </div>

      {/* Bottom-Right Live Carrier Beacon Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 42,
          right: 52,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '10px 22px',
          backgroundColor: 'rgba(10, 17, 30, 0.86)',
          border: '1.5px solid rgba(56,189,248,0.45)',
          borderRadius: 8,
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 24,
          fontWeight: 700,
          color: '#E2E8F0',
          letterSpacing: '0.05em',
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            backgroundColor: '#38BDF8',
            opacity: beaconGlow,
            boxShadow: '0 0 12px #38BDF8',
          }}
        />
        X-BAND 8.42 GHz · TX POWER: 22.4 W · 160 BPS
      </div>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
