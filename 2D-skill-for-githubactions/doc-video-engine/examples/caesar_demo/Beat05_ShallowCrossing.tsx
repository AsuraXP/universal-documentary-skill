import React from 'react';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { VignetteOverlay } from '../ui/Overlays';
import { CAST } from '../cast';

const INK = '#111111';

export const Beat05a_ShallowCrossing: React.FC<{
  localFrame: number;
  globalFrame: number;
  loudnessPerFrame: number[];
}> = ({ localFrame, globalFrame, loudnessPerFrame }) => {
  const cam = evalCamera(localFrame, 38, {
    startScale: 1.04,
    endScale: 1.09,
    startX: -12,
    endX: 12,
    startY: 0,
    endY: 0,
    mode: 'creep',
  });

  const waterShift = (globalFrame * 4) % 200;
  const splashR1 = 55 + ((localFrame * 2.5) % 45);
  const splashR2 = 55 + (((localFrame + 14) * 2.5) % 45);

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#172334' }}>
      {/* NIGHT RIVER HORIZON + MIST */}
      <ParallaxLayer cam={cam} depthFactor={0.65}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect x={-140} y={-80} width={2200} height={640} fill="#141F30" />
          <path d="M -100 470 Q 480 430 1020 465 Q 1540 420 2020 465 L 2020 560 L -100 560 Z" fill="#1C2736" stroke={INK} strokeWidth={4} />
          {/* Distant background soldiers wading in fog */}
          {[320, 510, 1460, 1650].map((sx, idx) => (
            <UniversalCharacter
              key={idx}
              profile={CAST.soldier}
              x={sx}
              y={710}
              height={380}
              view="side"
              facing="right"
              pose="walking"
              handProp="spear"
              silhouette
              silhouetteColor="#0F1622"
              noShadow
              frame={globalFrame + idx * 7}
              seedOffset={50 + idx}
            />
          ))}
          <ellipse cx={960} cy={560} rx={980} ry={65} fill="#89A8C4" opacity={0.14} />
        </svg>
      </ParallaxLayer>

      {/* SHALLOW RIVER SURFACE (BELOW CHARACTERS' ANKLES) + CHARACTERS */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Upper river surface behind legs */}
          <rect x={-140} y={555} width={2200} height={580} fill="#1E3B52" stroke={INK} strokeWidth={4} />

          {/* Centurion wading mid-river with torch, looking back at Caesar */}
          <UniversalCharacter
            profile={CAST.centurion}
            x={1160}
            y={875}
            height={580}
            view="threeQuarter"
            facing="left"
            expression="concerned"
            pose="holding"
            handProp="torch"
            noShadow
            frame={globalFrame}
            isSpeaking
            loudnessPerFrame={loudnessPerFrame}
            heroGlowColor="#F49A30"
            heroGlowSide="right"
            heroGlowIntensity={0.35}
            seedOffset={5}
          />

          {/* Caesar stepping forward in shallow water */}
          <UniversalCharacter
            profile={CAST.caesar}
            x={640}
            y={890}
            height={610}
            view="threeQuarter"
            facing="right"
            expression="deadpan"
            pose="idle"
            handProp="sword"
            noShadow
            frame={globalFrame}
            heroGlowColor="#F49A30"
            heroGlowSide="right"
            heroGlowIntensity={0.42}
            seedOffset={6}
          />

          {/* Foreground translucent water lapping over shins & animated splash rings! */}
          <rect x={-140} y={818} width={2200} height={310} fill="#1A354B" fillOpacity={0.72} />
          <line x1={-140} y1={818} x2={2060} y2={818} stroke="#6398B8" strokeOpacity={0.35} strokeWidth={3} />
          {Array.from({ length: 12 }).map((_, i) => {
            const rx = ((i * 190 + waterShift) % 2100) - 100;
            const ry = 855 + (i % 3) * 52;
            return <line key={i} x1={rx} y1={ry} x2={rx + 95} y2={ry} stroke="#78ACC9" strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />;
          })}

          {/* Concentric Splash Rings around shins */}
          {[640, 1160].map((cx, idx) => (
            <g key={idx} transform={`translate(${cx}, 842)`}>
              <ellipse cx={0} cy={0} rx={splashR1} ry={14} fill="none" stroke="#B7DAEE" strokeOpacity={Math.max(0, 1 - (splashR1 - 55) / 45)} strokeWidth={3.5} />
              <ellipse cx={0} cy={0} rx={splashR2} ry={14} fill="none" stroke="#B7DAEE" strokeOpacity={Math.max(0, 1 - (splashR2 - 55) / 45)} strokeWidth={3.5} />
            </g>
          ))}
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="dark" />
    </div>
  );
};

export const Beat05b_CloseUp: React.FC<{
  localFrame: number;
  globalFrame: number;
  loudnessPerFrame: number[];
}> = ({ localFrame, globalFrame, loudnessPerFrame }) => {
  const cam = evalCamera(localFrame, 40, {
    startScale: 1.0,
    endScale: 1.04,
    startX: 0,
    endX: -8,
    startY: 0,
    endY: 0,
    mode: 'lockedDrift',
  });

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#121B2B' }}>
      {/* Dramatic dual moonlight + campfire bokeh background */}
      <ParallaxLayer cam={cam} depthFactor={0.6} blurPx={8}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <radialGradient id="fireGlowR" cx="85%" cy="65%" r="55%">
              <stop offset="0%" stopColor="#F48E24" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#F48E24" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="moonGlowL" cx="15%" cy="30%" r="55%">
              <stop offset="0%" stopColor="#6D9DC5" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#6D9DC5" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-100} y={-100} width={2120} height={1280} fill="#141F30" />
          <rect x={-100} y={-100} width={2120} height={1280} fill="url(#moonGlowL)" />
          <rect x={-100} y={-100} width={2120} height={1280} fill="url(#fireGlowR)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={1280 + i * 95 + Math.sin((globalFrame + i * 9) * 0.16) * 24}
              cy={880 - ((globalFrame * 7 + i * 140) % 780)}
              r={6 + (i % 2) * 3}
              fill="#FFB84D"
              opacity={0.75}
            />
          ))}
        </svg>
      </ParallaxLayer>

      {/* Earned deadpan close-up */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={CAST.caesar}
            x={960}
            y={1820}
            height={1760}
            view="threeQuarter"
            facing="right"
            expression="deadpan"
            pose="idle"
            noShadow
            frame={globalFrame}
            isSpeaking
            loudnessPerFrame={loudnessPerFrame}
            heroGlowColor="#F48E24"
            heroGlowSide="right"
            heroGlowIntensity={0.55}
            seedOffset={7}
          />
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="dark" />
    </div>
  );
};
