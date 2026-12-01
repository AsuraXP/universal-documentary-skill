import React from 'react';
import { Easing, interpolate } from 'remotion';

export interface CameraMotion {
  startScale: number;
  endScale: number;
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  mode: 'creep' | 'creepPunch' | 'settle' | 'lockedDrift';
  punchFrame?: number;
}

export function evalCamera(
  localFrame: number,
  durationFrames: number,
  cfg: CameraMotion
): { scale: number; x: number; y: number } {
  const t = Math.min(1, Math.max(0, localFrame / Math.max(1, durationFrames)));

  if (cfg.mode === 'lockedDrift') {
    // Skit locked shot: barely visible continuous drift, no zoom
    const drift = Math.sin(localFrame * 0.045) * 4;
    return {
      scale: cfg.startScale,
      x: cfg.startX + drift,
      y: cfg.startY + Math.cos(localFrame * 0.035) * 2,
    };
  }

  let p = t;
  if (cfg.mode === 'settle') {
    // Finish move smoothly in first ~45%, then tiny micro-drift hold
    p = interpolate(t, [0, 0.48, 1], [0, 0.94, 1], {
      easing: Easing.out(Easing.cubic),
    });
  } else if (cfg.mode === 'creepPunch') {
    // Smooth continuous curve accelerating subtly onto the punch word, never dropping to zero mid-move
    const pf = (cfg.punchFrame ?? Math.floor(durationFrames * 0.6)) / Math.max(1, durationFrames);
    p = interpolate(t, [0, pf * 0.6, pf, 1], [0, 0.30, 0.88, 1], {
      easing: Easing.inOut(Easing.quad),
    });
  } else {
    // creep: steady continuous travel
    p = t;
  }

  return {
    scale: cfg.startScale + (cfg.endScale - cfg.startScale) * p,
    x: cfg.startX + (cfg.endX - cfg.startX) * p,
    y: cfg.startY + (cfg.endY - cfg.startY) * p,
  };
}

export const ParallaxLayer: React.FC<{
  cam: { scale: number; x: number; y: number };
  depthFactor: number; // e.g., 0.72 back wall, 0.90 furniture, 1.00 cast, 1.65 fg
  blurPx?: number;
  children: React.ReactNode;
}> = ({ cam, depthFactor, blurPx = 0, children }) => {
  const layerScale = 1 + (cam.scale - 1) * depthFactor;
  const layerX = cam.x * depthFactor;
  const layerY = cam.y * depthFactor;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: '50% 50%',
        transform: `translate(${layerX}px, ${layerY}px) scale(${layerScale})`,
        filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
};
