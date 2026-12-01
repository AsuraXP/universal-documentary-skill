import React from 'react';
import { Easing, interpolate } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { TitleOverlay, VignetteOverlay } from '../ui/Overlays';
import { THEMES } from '../themes/themes';
import { CAST } from '../cast';

const INK = '#111111';

export const Beat06_DawnMarch: React.FC<{
  localFrame: number;
  globalFrame: number;
}> = ({ localFrame, globalFrame }) => {
  const cam = evalCamera(localFrame, 60, {
    startScale: 1.08,
    endScale: 1.0,
    startX: -20,
    endX: 16,
    startY: 16,
    endY: -10,
    mode: 'creep',
  });

  // Entire legion column marches continuously right across the stone Roman bridge
  const marchOffset = interpolate(localFrame, [0, 60], [-80, 140]);

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#2A1D24' }}>
      {/* BURNING DAWN HORIZON & SUNRISE */}
      <ParallaxLayer cam={cam} depthFactor={0.5}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="dawnSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E2036" />
              <stop offset="45%" stopColor="#7C3430" />
              <stop offset="82%" stopColor="#E68A3E" />
              <stop offset="100%" stopColor="#F4C462" />
            </linearGradient>
          </defs>
          <rect x={-160} y={-100} width={2240} height={1280} fill="url(#dawnSky)" />
          {/* Rising Sun behind bridge */}
          <circle cx={960} cy={710} r={190} fill="#FFE28A" opacity={0.85} />
          {/* Dramatic Dark Cloud Streaks */}
          <path d="M -120 190 Q 320 130 760 205 Q 1240 250 1840 165 L 2040 180 L 2040 250 Q 1340 310 820 260 Q 340 215 -120 260 Z" fill="#1D192B" opacity={0.45} />
          {/* Distant hills */}
          <path d="M -120 715 Q 380 635 840 695 Q 1380 615 2040 690 L 2040 780 L -120 780 Z" fill="#322126" />
        </svg>
      </ParallaxLayer>

      {/* MARCHING LEGION COLUMN + ROMAN STONE BRIDGE ARCHES + RIVER REFLECTION */}
      <ParallaxLayer cam={cam} depthFactor={0.95}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Marching column silhouettes walking across bridge deck (y=690) */}
          <g transform={`translate(${marchOffset}, 0)`}>
            {/* Caesar leading in front */}
            <UniversalCharacter
              profile={CAST.caesar}
              x={1460}
              y={700}
              height={290}
              view="side"
              facing="right"
              pose="walking"
              handProp="sword"
              silhouette
              silhouetteColor="#171216"
              noShadow
              frame={globalFrame}
              seedOffset={71}
            />
            {/* Standard bearer */}
            <g transform="translate(1285, 420)">
              <rect x={-4} y={-60} width={8} height={330} fill="#171216" />
              <polygon points="-28,-52 0,-92 28,-52 14,-44 -14,-44" fill="#171216" />
            </g>
            {[1310, 1170, 1030, 890, 750, 610, 470, 330, 190, 50].map((sx, idx) => (
              <UniversalCharacter
                key={idx}
                profile={CAST.soldier}
                x={sx}
                y={700}
                height={275}
                view="side"
                facing="right"
                pose="walking"
                handProp="spear"
                silhouette
                silhouetteColor="#171216"
                noShadow
                frame={globalFrame + idx * 5}
                seedOffset={80 + idx}
              />
            ))}
          </g>

          {/* 3-Arch Roman Stone Bridge */}
          <path
            d="M -160 690 L 2080 690 L 2080 910 L 1680 910 A 210 175 0 0 0 1260 910 L 1160 910 A 210 175 0 0 0 740 910 L 640 910 A 210 175 0 0 0 220 910 L -160 910 Z"
            fill="#1D161A"
            stroke={INK}
            strokeWidth={5}
          />
          <line x1={-160} y1={690} x2={2080} y2={690} stroke="#3B2B2D" strokeWidth={8} />

          {/* Sunlit river reflection beneath bridge */}
          <rect x={-160} y={880} width={2240} height={240} fill="#212B3D" stroke={INK} strokeWidth={4} />
          <ellipse cx={960} cy={975} rx={240} ry={55} fill="#F4B254" opacity={0.42} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={740 + i * 75} y1={945 + (i % 2) * 35} x2={820 + i * 75} y2={945 + (i % 2) * 35} stroke="#FFE28A" strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" />
          ))}
        </svg>
      </ParallaxLayer>

      {/* Bold Headline Typography in Sunrise Sky above Bridge */}
      <TitleOverlay
        lines={[
          { text: 'THE NIGHT' },
          { text: 'ROME' },
          { text: 'BROKE', accent: true },
        ]}
        localFrame={localFrame}
        startFrame={6}
        top={105}
        theme={THEMES.historical_old_age}
      />

      <VignetteOverlay tone="mid" />
    </div>
  );
};
