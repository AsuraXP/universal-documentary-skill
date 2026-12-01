import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';

/**
 * Wrapper around @remotion/three's ThreeCanvas enforcing:
 * - THREE.NoToneMapping so 3D albedo matches crisp 2D illustrated palettes
 * - sRGB color space & optional linear/exponential scene fog
 * - Clean headless WebGL rendering (pass --gl=swangle via CLI)
 */
export const SafeThreeCanvas: React.FC<{
  width?: number;
  height?: number;
  fov?: number;
  bgColor?: string;
  transparent?: boolean;
  fogColor?: string;
  fogNear?: number;
  fogFar?: number;
  children: React.ReactNode;
}> = ({
  width = 1920,
  height = 1080,
  fov = 45,
  bgColor = '#141B29',
  transparent = false,
  fogColor,
  fogNear = 18,
  fogFar = 95,
  children,
}) => (
  <ThreeCanvas
    width={width}
    height={height}
    camera={{ fov, near: 0.1, far: 300 }}
    gl={{ antialias: true, alpha: transparent, toneMapping: THREE.NoToneMapping }}
    style={{ width, height, backgroundColor: transparent ? 'transparent' : bgColor }}
  >
    {!transparent && <color attach="background" args={[bgColor]} />}
    {fogColor && <fog attach="fog" args={[fogColor, fogNear, fogFar]} />}
    {children}
  </ThreeCanvas>
);

/**
 * Deterministic spline camera controller driven directly by normalized progress t in [0..1].
 */
export const SplineCameraRig: React.FC<{
  t: number;
  posPoints: [number, number, number][];
  lookPoints: [number, number, number][];
}> = ({ t, posPoints, lookPoints }) => {
  const { camera } = useThree();
  const clampedT = Math.min(1, Math.max(0, t));

  const curves = useMemo(() => {
    return {
      pos: new THREE.CatmullRomCurve3(posPoints.map((p) => new THREE.Vector3(...p))),
      look: new THREE.CatmullRomCurve3(lookPoints.map((p) => new THREE.Vector3(...p))),
    };
  }, [posPoints, lookPoints]);

  const pos = curves.pos.getPoint(clampedT);
  const target = curves.look.getPoint(clampedT);
  camera.position.copy(pos);
  camera.lookAt(target);

  return null;
};

/**
 * Crisp 3D Box with optional dark comic-ink edge lines so 3D geometry matches 2D SVG aesthetics.
 */
export const InkedBox: React.FC<{
  args: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  edgeColor?: string;
  map?: THREE.Texture;
  roughness?: number;
  metalness?: number;
}> = ({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#CBD5E1',
  emissive = '#000000',
  emissiveIntensity = 0,
  edgeColor = '#111111',
  map,
  roughness = 0.55,
  metalness = 0.2,
}) => {
  const edgesGeo = useMemo(() => {
    const g = new THREE.BoxGeometry(...args);
    const e = new THREE.EdgesGeometry(g, 20);
    g.dispose();
    return e;
  }, [args[0], args[1], args[2]]);

  useEffect(() => () => edgesGeo.dispose(), [edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={args} />
        <meshStandardMaterial
          color={color}
          map={map}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={roughness}
          metalness={metalness}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={edgeColor} />
      </lineSegments>
    </group>
  );
};

/**
 * Crisp 3D Cylinder / Cone with optional dark edge lines.
 */
export const InkedCylinder: React.FC<{
  args: [number, number, number, number?];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  edgeColor?: string;
  map?: THREE.Texture;
  roughness?: number;
  metalness?: number;
  thresholdAngle?: number;
}> = ({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#E2E8F0',
  emissive = '#000000',
  emissiveIntensity = 0,
  edgeColor = '#111111',
  map,
  roughness = 0.5,
  metalness = 0.25,
  thresholdAngle = 28,
}) => {
  const edgesGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(...args);
    const e = new THREE.EdgesGeometry(g, thresholdAngle);
    g.dispose();
    return e;
  }, [args[0], args[1], args[2], args[3] ?? 24, thresholdAngle]);

  useEffect(() => () => edgesGeo.dispose(), [edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <cylinderGeometry args={args} />
        <meshStandardMaterial
          color={color}
          map={map}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={roughness}
          metalness={metalness}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={edgeColor} />
      </lineSegments>
    </group>
  );
};

/**
 * True Concave Parabolic Dish built via LatheGeometry (with realistic front concavity + back thickness).
 */
export const ParabolicDish: React.FC<{
  radius?: number;
  depth?: number;
  thickness?: number;
  segments?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  backColor?: string;
  edgeColor?: string;
  map?: THREE.Texture;
}> = ({
  radius = 2.0,
  depth = 0.55,
  thickness = 0.08,
  segments = 36,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#EEF2F7',
  backColor = '#94A3B8',
  edgeColor = '#111827',
  map,
}) => {
  const { frontGeo, backGeo, rimGeo } = useMemo(() => {
    const steps = 12;
    const fPts: THREE.Vector2[] = [];
    const bPts: THREE.Vector2[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const r = Math.max(0.001, u * radius);
      const y = depth * u * u;
      fPts.push(new THREE.Vector2(r, y));
      bPts.push(new THREE.Vector2(r, y - thickness * (1 - 0.35 * u)));
    }
    const fg = new THREE.LatheGeometry(fPts, segments);
    const bg = new THREE.LatheGeometry(bPts.reverse(), segments);
    const rg = new THREE.TorusGeometry(radius, thickness * 0.55, 8, segments);
    return { frontGeo: fg, backGeo: bg, rimGeo: rg };
  }, [radius, depth, thickness, segments]);

  useEffect(
    () => () => {
      frontGeo.dispose();
      backGeo.dispose();
      rimGeo.dispose();
    },
    [frontGeo, backGeo, rimGeo]
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={frontGeo}>
        <meshStandardMaterial color={color} map={map} roughness={0.42} metalness={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={backGeo}>
        <meshStandardMaterial color={backColor} roughness={0.62} metalness={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rimGeo} position={[0, depth, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={edgeColor} roughness={0.7} />
      </mesh>
    </group>
  );
};

/**
 * Multi-depth deterministic 3D Starfield sharing 1 low-poly SphereGeometry across all stars.
 */
export const Starfield3D: React.FC<{
  count?: number;
  minRadius?: number;
  maxRadius?: number;
  yRange?: [number, number];
  zOffset?: number;
  frame?: number;
}> = ({
  count = 140,
  minRadius = 22,
  maxRadius = 62,
  yRange = [-22, 26],
  zOffset = -8,
  frame = 0,
}) => {
  const sharedGeo = useMemo(() => new THREE.SphereGeometry(1, 6, 6), []);
  useEffect(() => () => sharedGeo.dispose(), [sharedGeo]);

  const stars = useMemo(() => {
    const palette = ['#F8FAFC', '#BAE6FD', '#FEF3C7', '#E0F2FE', '#FDE68A'];
    const arr: { pos: [number, number, number]; size: number; color: string; phase: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = i * 2.3999632;
      const frac = ((i * 73) % 100) / 100;
      const r = minRadius + frac * (maxRadius - minRadius);
      const yFrac = ((i * 37) % 100) / 100;
      const y = yRange[0] + yFrac * (yRange[1] - yRange[0]);
      const size = i % 11 === 0 ? 0.13 : i % 4 === 0 ? 0.08 : 0.045;
      arr.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r + zOffset],
        size,
        color: palette[i % palette.length],
        phase: i * 0.7,
      });
    }
    return arr;
  }, [count, minRadius, maxRadius, yRange[0], yRange[1], zOffset]);

  return (
    <group>
      {stars.map((s, idx) => {
        const twinkle = (0.8 + 0.25 * Math.sin(frame * 0.12 + s.phase)) * s.size;
        return (
          <mesh key={idx} geometry={sharedGeo} position={s.pos} scale={twinkle}>
            <meshBasicMaterial color={s.color} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Cached CanvasTexture builder for crisp illustrated surfaces (foil, grids, dashboards, stone).
 */
export function makeProceduralTexture(
  drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w = 512,
  h = 512
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Clean 3D Orbital / Boundary Ring for astronomy, physics, economics, or territory boundaries.
 */
export const OrbitRing3D: React.FC<{
  radius?: number;
  tube?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  color?: string;
  opacity?: number;
}> = ({
  radius = 3,
  tube = 0.03,
  rotation = [Math.PI / 2, 0, 0],
  position = [0, 0, 0],
  color = '#38BDF8',
  opacity = 0.65,
}) => (
  <mesh position={position} rotation={rotation}>
    <torusGeometry args={[radius, tube, 10, 64]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} />
  </mesh>
);

/**
 * Low-poly inked terrain / elevation mesh for geography, history, climate, or geology dioramas.
 */
export const ProceduralTerrain3D: React.FC<{
  width?: number;
  depth?: number;
  segments?: number;
  heightFn?: (x: number, z: number) => number;
  color?: string;
  wireColor?: string;
  position?: [number, number, number];
}> = ({
  width = 16,
  depth = 16,
  segments = 24,
  heightFn = (x, z) => Math.sin(x * 0.6) * Math.cos(z * 0.5) * 0.9,
  color = '#334155',
  wireColor = '#1E293B',
  position = [0, 0, 0],
}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, depth, segments, segments);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, heightFn(vx, vz));
    }
    g.computeVertexNormals();
    return g;
  }, [width, depth, segments]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group position={position}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} flatShading roughness={0.88} />
      </mesh>
      <mesh geometry={geo} position={[0, 0.015, 0]}>
        <meshBasicMaterial color={wireColor} wireframe transparent opacity={0.32} />
      </mesh>
    </group>
  );
};
