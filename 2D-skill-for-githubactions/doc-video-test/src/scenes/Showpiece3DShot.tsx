import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import {
  createBrickFacadeTexture,
  createCheckerFloorTexture,
  createDinerWallTexture,
  createHaloTexture,
  createJensenCutoutTexture,
  createRoadTexture,
  createSignTexture,
} from '../three/textures';
import { VignetteOverlay } from '../ui/Overlays';

const INK_COLOR = '#111111';

// Helper: toon-flat box with crisp #111111 ink edge lines
const InkBox: React.FC<{
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  map?: THREE.Texture;
  opacity?: number;
}> = ({ size, position = [0, 0, 0], rotation = [0, 0, 0], color = '#ffffff', map, opacity = 1 }) => {
  const edgeGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(size[0], size[1], size[2]);
    return new THREE.EdgesGeometry(box);
  }, [size[0], size[1], size[2]]);

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={size} />
        <meshBasicMaterial
          color={map ? '#ffffff' : color}
          map={map}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <lineSegments geometry={edgeGeo}>
        <lineBasicMaterial color={INK_COLOR} />
      </lineSegments>
    </group>
  );
};

// Continuous Catmull-Rom camera curve: Street -> through open diner door -> inside diner -> arcing around Jensen & 3D Hero Chip
const POS_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.95, 1.72, 12.0),
  new THREE.Vector3(0.30, 1.62, 6.8),
  new THREE.Vector3(0.0, 1.52, 3.6), // dead-center of 2.4m wide doorway
  new THREE.Vector3(-0.42, 1.48, 1.65),
  new THREE.Vector3(0.75, 1.44, 0.72), // sweeping arc inside diner!
]);

const LOOK_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.0, 1.65, 3.5),
  new THREE.Vector3(0.0, 1.45, 0.4),
  new THREE.Vector3(0.05, 1.28, -2.5),
  new THREE.Vector3(-0.08, 1.22, -2.65),
]);

const SceneContent: React.FC<{ frame: number; totalFrames: number }> = ({
  frame,
  totalFrames,
}) => {
  // Subtle smooth S-curve only at start/end so speed never drops to zero mid-flight
  const rawT = Math.min(1, Math.max(0, frame / Math.max(1, totalFrames - 1)));
  const t = rawT * rawT * (3 - 2 * rawT);

  const camPos = POS_CURVE.getPoint(t);
  const lookAt = LOOK_CURVE.getPoint(t);

  // Switch off exterior facade/street cleanly once camera clears doorway (z < 3.25)
  const showExterior = camPos.z >= 3.25;

  const textures = useMemo(() => {
    return {
      brick: createBrickFacadeTexture(),
      dinerWall: createDinerWallTexture(),
      floor: createCheckerFloorTexture(),
      road: createRoadTexture(),
      marquee: createSignTexture('#242E3A', '#C33631', [
        { text: "DENNY'S", color: '#F0C946', size: 112, y: 128 },
      ]),
      openSign: createSignTexture('#1B2230', '#C33631', [
        { text: 'OPEN', color: '#F2726B', size: 118, y: 128 },
      ]),
      menuBoard: createSignTexture('#26313A', '#6E4726', [
        { text: "DENNY'S DINER", color: '#F4F1EA', size: 54, y: 74 },
        { text: 'COFFEE  95¢', color: '#F0C946', size: 48, y: 142 },
        { text: 'EAST SAN JOSE', color: '#ACBAB7', size: 36, y: 202 },
      ]),
      haloGreen: createHaloTexture('#8FD23F'),
      haloWarm: createHaloTexture('#FFE3A0'),
      jensen: createJensenCutoutTexture(),
    };
  }, []);

  // Camera billboard angle for 2D Jensen cut-out so it turns smoothly to face camera
  const jensenPos: [number, number, number] = [-1.25, 1.0, -2.7];
  const jensenYaw = Math.atan2(camPos.x - jensenPos[0], camPos.z - jensenPos[2]);

  // 3D Hero Chip spin
  const chipRotY = frame * 0.05;
  const chipBobY = Math.sin(frame * 0.1) * 0.04;

  // Floating dust motes inside diner
  const dust = [
    [-0.5, 1.9, -1.6],
    [0.3, 2.2, -2.0],
    [1.4, 1.7, -1.9],
    [-0.9, 1.5, -2.2],
    [0.7, 2.0, -2.5],
  ];

  // Camera sync inside R3F tree via camera prop / ref update
  const camMatrix = useMemo(() => {
    const c = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 100);
    c.position.copy(camPos);
    c.lookAt(lookAt);
    c.updateMatrixWorld();
    return { pos: camPos, quat: c.quaternion.clone() };
  }, [camPos.x, camPos.y, camPos.z, lookAt.x, lookAt.y, lookAt.z]);

  return (
    <>
      {/* Update default R3F camera every frame deterministically */}
      <CameraUpdater position={camMatrix.pos} quaternion={camMatrix.quat} />

      <color attach="background" args={[showExterior ? '#1D293D' : '#2E2219']} />
      <fog attach="fog" args={[showExterior ? '#22314A' : '#35271D', 6, 26]} />

      {/* ==================== EXTERIOR STREET & FACADE ==================== */}
      {showExterior && (
        <group>
          {/* Sidewalk */}
          <mesh position={[0, 0, 5.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[18, 3.8]} />
            <meshBasicMaterial color="#7C776E" />
          </mesh>
          {/* Curb */}
          <InkBox size={[18, 0.14, 0.25]} position={[0, 0.03, 7.25]} color="#68635B" />
          {/* Road with painted yellow centerline */}
          <mesh position={[0, -0.04, 10.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[18, 6.8]} />
            <meshBasicMaterial map={textures.road} />
          </mesh>

          {/* Foreground Fly-by Streetlamp (left edge, passes close to lens!) */}
          <group position={[-1.85, 0, 8.2]}>
            <InkBox size={[0.16, 3.3, 0.16]} position={[0, 1.65, 0]} color="#2C3E50" />
            <InkBox size={[0.6, 0.14, 0.16]} position={[0.25, 3.22, 0]} color="#2C3E50" />
            <InkBox size={[0.34, 0.36, 0.34]} position={[0.45, 3.0, 0]} color="#FFF0B8" />
            <sprite position={[0.45, 3.0, 0]} scale={[2.2, 2.2, 1]}>
              <spriteMaterial map={textures.haloWarm} transparent opacity={0.55} depthWrite={false} />
            </sprite>
          </group>

          {/* Foreground Fly-by Fire Hydrant / Newspaper Box (right edge) */}
          <group position={[1.95, 0, 6.4]}>
            <InkBox size={[0.46, 0.92, 0.46]} position={[0, 0.46, 0]} color="#C33631" />
            <InkBox size={[0.4, 0.28, 0.04]} position={[0, 0.65, 0.24]} color="#F4F1EA" />
          </group>

          {/* Diner Storefront Wall at z = 3.5 with REAL 2.4m wide OPEN DOORWAY (x = -1.2..+1.2) */}
          {/* Left & Right brick facade wings */}
          <InkBox size={[4.4, 3.8, 0.3]} position={[-3.4, 1.9, 3.5]} map={textures.brick} />
          <InkBox size={[4.4, 3.8, 0.3]} position={[3.4, 1.9, 3.5]} map={textures.brick} />
          {/* Header wood-trim lintel above doorway (y = 2.75..3.8) so brick scale never mismatches */}
          <InkBox size={[2.5, 1.05, 0.32]} position={[0, 3.275, 3.5]} color="#6E4726" />
          {/* Door frame posts */}
          <InkBox size={[0.14, 2.75, 0.34]} position={[-1.2, 1.375, 3.5]} color="#4A301A" />
          <InkBox size={[0.14, 2.75, 0.34]} position={[1.2, 1.375, 3.5]} color="#4A301A" />

          {/* Storefront Windows (dark warm interior-lit glass panes with blinds) */}
          <InkBox size={[2.2, 1.45, 0.08]} position={[-2.9, 1.78, 3.66]} color="#252E3C" />
          <InkBox size={[2.0, 1.25, 0.09]} position={[-2.9, 1.78, 3.67]} color="#FFE3A0" opacity={0.28} />
          <InkBox size={[2.2, 1.45, 0.08]} position={[2.9, 1.78, 3.66]} color="#252E3C" />
          <InkBox size={[2.0, 1.25, 0.09]} position={[2.9, 1.78, 3.67]} color="#FFE3A0" opacity={0.28} />
          {/* OPEN Neon Sign in right window */}
          <mesh position={[2.65, 2.02, 3.74]}>
            <planeGeometry args={[1.05, 0.52]} />
            <meshBasicMaterial map={textures.openSign} />
          </mesh>

          {/* Marquee DENNY'S Roof Sign */}
          <InkBox size={[4.2, 1.25, 0.36]} position={[0, 4.35, 3.55]} map={textures.marquee} />
          <InkBox size={[11.2, 0.28, 0.6]} position={[0, 3.8, 3.55]} color="#C33631" />
        </group>
      )}

      {/* ==================== DINER INTERIOR (z = +3.4 to -5.5) ==================== */}
      <group>
        {/* Checkerboard floor */}
        <mesh position={[0, 0, -1.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[11, 9]} />
          <meshBasicMaterial map={textures.floor} />
        </mesh>
        {/* Ceiling */}
        <mesh position={[0, 3.9, -1.05]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[11, 9]} />
          <meshBasicMaterial color="#4A3A2D" />
        </mesh>

        {/* Back Wall (z = -5.5) */}
        <mesh position={[0, 1.95, -5.5]}>
          <planeGeometry args={[11, 3.9]} />
          <meshBasicMaterial map={textures.dinerWall} />
        </mesh>
        {/* Left & Right Interior Walls (patterned diner wall texture!) */}
        <mesh position={[-5.5, 1.95, -1.0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[9, 3.9]} />
          <meshBasicMaterial map={textures.dinerWall} />
        </mesh>
        <mesh position={[5.5, 1.95, -1.0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[9, 3.9]} />
          <meshBasicMaterial map={textures.dinerWall} />
        </mesh>

        {/* Interior Wall Props: Menu board + Clock + Back Window */}
        <mesh position={[1.45, 2.38, -5.45]}>
          <planeGeometry args={[2.1, 1.05]} />
          <meshBasicMaterial map={textures.menuBoard} />
        </mesh>
        {/* Wall Clock with hands */}
        <group position={[-0.4, 2.55, -5.44]}>
          <mesh>
            <circleGeometry args={[0.34, 28]} />
            <meshBasicMaterial color="#2C3E50" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.27, 28]} />
            <meshBasicMaterial color="#F4F1EA" />
          </mesh>
          <mesh position={[-0.06, 0.07, 0.02]} rotation={[0, 0, 0.7]}>
            <planeGeometry args={[0.03, 0.16]} />
            <meshBasicMaterial color="#111111" />
          </mesh>
          <mesh position={[0.08, 0.02, 0.02]} rotation={[0, 0, -1.2]}>
            <planeGeometry args={[0.025, 0.2]} />
            <meshBasicMaterial color="#C33631" />
          </mesh>
        </group>
        {/* Left wall window + warm interior OPEN sign */}
        <InkBox size={[2.2, 1.35, 0.08]} position={[-2.4, 2.35, -5.44]} color="#1D2736" />
        <mesh position={[-2.8, 2.5, -5.38]}>
          <planeGeometry args={[0.85, 0.42]} />
          <meshBasicMaterial map={textures.openSign} />
        </mesh>

        {/* Warm floor light pool under booth table */}
        <mesh position={[1.15, 0.012, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 2.4]} />
          <meshBasicMaterial map={textures.haloWarm} transparent opacity={0.45} depthWrite={false} />
        </mesh>

        {/* Diner Booth & Table (at x = +1.15, z = -2.6) */}
        <group position={[1.15, 0, -2.6]}>
          {/* Red vinyl booth backrest & seat cushion (zero overlap so zero z-fighting) */}
          <InkBox size={[0.36, 1.25, 1.45]} position={[0.96, 0.625, 0]} color="#A32C28" />
          <InkBox size={[0.42, 0.5, 1.45]} position={[0.56, 0.25, 0]} color="#C33631" />
          {/* Table base & top */}
          <InkBox size={[0.16, 0.72, 0.16]} position={[0, 0.36, 0]} color="#4F5864" />
          <InkBox size={[0.68, 0.07, 0.68]} position={[0, 0.035, 0]} color="#363D47" />
          <InkBox size={[1.36, 0.09, 1.2]} position={[0, 0.76, 0]} color="#E4DCCB" />
          {/* Coffee mug (cylindrical cup + coffee top + handle) */}
          <group position={[0.42, 0.87, 0.25]}>
            <mesh>
              <cylinderGeometry args={[0.065, 0.06, 0.14, 16]} />
              <meshBasicMaterial color="#F4F1EA" />
            </mesh>
            <mesh position={[0, 0.071, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.055, 16]} />
              <meshBasicMaterial color="#5C3A21" />
            </mesh>
            <InkBox size={[0.05, 0.08, 0.025]} position={[0.075, 0, 0]} color="#F4F1EA" />
          </group>
          {/* Green surface tint on table top */}
          <mesh position={[0, 0.815, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.1, 1.0]} />
            <meshBasicMaterial map={textures.haloGreen} transparent opacity={0.55} depthWrite={false} />
          </mesh>
        </group>

        {/* Hanging Red Pendant Lamp above Table */}
        <group position={[1.15, 2.65, -2.6]}>
          <InkBox size={[0.04, 1.35, 0.04]} position={[0, 0.7, 0]} color="#111111" />
          <InkBox size={[0.56, 0.26, 0.56]} position={[0, 0, 0]} color="#C33631" />
          <sprite position={[0, -0.25, 0]} scale={[1.9, 1.9, 1]}>
            <spriteMaterial map={textures.haloWarm} transparent opacity={0.4} depthWrite={false} />
          </sprite>
        </group>

        {/* 3D SHOWPIECE HERO OBJECT: Rotating NV1 Microchip above Table */}
        <group position={[1.15, 1.24 + chipBobY, -2.6]} rotation={[0.28, chipRotY, 0.08]}>
          {/* Radial luminous halo behind chip */}
          <sprite scale={[1.65, 1.65, 1]}>
            <spriteMaterial map={textures.haloGreen} transparent opacity={0.72} depthWrite={false} />
          </sprite>
          {/* PCB Substrate */}
          <InkBox size={[0.54, 0.07, 0.54]} color="#253528" />
          {/* Green silicon die */}
          <InkBox size={[0.34, 0.1, 0.34]} position={[0, 0.02, 0]} color="#64A14B" />
          <InkBox size={[0.22, 0.12, 0.22]} position={[0, 0.03, 0]} color="#8FD23F" />
          {/* Gold IC pins along all 4 sides */}
          {[-0.18, -0.06, 0.06, 0.18].map((p, idx) => (
            <React.Fragment key={idx}>
              <InkBox size={[0.05, 0.04, 0.1]} position={[p, 0, 0.3]} color="#D8C27A" />
              <InkBox size={[0.05, 0.04, 0.1]} position={[p, 0, -0.3]} color="#D8C27A" />
              <InkBox size={[0.1, 0.04, 0.05]} position={[0.3, 0, p]} color="#D8C27A" />
              <InkBox size={[0.1, 0.04, 0.05]} position={[-0.3, 0, p]} color="#D8C27A" />
            </React.Fragment>
          ))}
        </group>

        {/* 2D CUT-OUT CHARACTER: Jensen standing on cast line (turns to face camera!) */}
        <group position={jensenPos}>
          {/* Ground shadow ellipse */}
          <mesh position={[0.08, -0.99, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 0.45, 1]}>
            <circleGeometry args={[0.48, 24]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.38} depthWrite={false} />
          </mesh>
          {/* 2D Billboard cut-out */}
          <mesh rotation={[0, jensenYaw, 0]}>
            <planeGeometry args={[1.15, 2.02]} />
            <meshBasicMaterial map={textures.jensen} transparent alphaTest={0.08} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Subtle in-world dust motes floating inside diner */}
        {dust.map(([dx, dy, dz], i) => (
          <mesh
            key={i}
            position={[
              dx + Math.sin((frame + i * 14) * 0.06) * 0.08,
              dy + Math.cos((frame + i * 11) * 0.05) * 0.06,
              dz,
            ]}
          >
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#FFF4CC" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>
    </>
  );
};

// Synchronizes R3F camera every Remotion frame deterministically
import { useThree } from '@react-three/fiber';
const CameraUpdater: React.FC<{
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
}> = ({ position, quaternion }) => {
  const { camera } = useThree();
  camera.position.copy(position);
  camera.quaternion.copy(quaternion);
  camera.updateMatrixWorld();
  return null;
};

export const Showpiece3DShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  return (
    <div style={{ width, height, position: 'relative', backgroundColor: '#000000' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 48, near: 0.1, far: 100 }}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
      >
        <SceneContent frame={frame} totalFrames={durationInFrames} />
      </ThreeCanvas>
      <VignetteOverlay tone="mid" />
    </div>
  );
};
