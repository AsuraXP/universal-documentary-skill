import React from 'react';
import { Easing, interpolate } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { VignetteOverlay } from '../ui/Overlays';
import { CAST } from '../cast';

const INK = '#111111';

export const Beat01_Riverbank: React.FC<{
  localFrame: number;
  globalFrame: number;
  loudnessPerFrame: number[];
}> = ({ localFrame, globalFrame, loudnessPerFrame }) => {
  const cam = evalCamera(localFrame, 66, {
    startScale: 1.0,
    endScale: 1.1,
    startX: 35,
    endX: -30,
    startY: 0,
    endY: 8,
    mode: 'creep',
  });

  // Caesar walks up from the left bank toward the water's edge, then stops and stares across
  const walkT = interpolate(localFrame, [0, 36], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const caesarX = interpolate(walkT, [0, 1], [310, 620]);
  const isWalking = localFrame < 34;

  const flicker = Math.sin(globalFrame * 0.65) * 4;
  const rippleShift = (globalFrame * 3.5) % 180;

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#131C2E' }}>
      {/* SKY + CRESCENT MOON + DISTANT CYPRESS HILLS */}
      <ParallaxLayer cam={cam} depthFactor={0.55}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="nightSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0E1729" />
              <stop offset="65%" stopColor="#1E2F4A" />
              <stop offset="100%" stopColor="#2C3E58" />
            </linearGradient>
          </defs>
          <rect x={-140} y={-80} width={2200} height={760} fill="url(#nightSky)" />

          {/* Stars */}
          {[
            [220, 110], [410, 72], [680, 130], [890, 65], [1140, 115], [1480, 82], [1710, 140], [1600, 210],
          ].map(([sx, sy], idx) => (
            <circle key={idx} cx={sx} cy={sy} r={idx % 2 === 0 ? 3 : 2} fill="#EAE4D5" opacity={0.65} />
          ))}

          {/* Crescent Moon */}
          <circle cx={1460} cy={175} r={54} fill="#F5E6B8" />
          <circle cx={1482} cy={164} r={48} fill="#142138" />

          {/* Distant Italian Hills + Roman cypress silhouettes */}
          <path d="M -120 510 Q 320 410 740 480 Q 1180 390 1620 465 L 2040 435 L 2040 620 L -120 620 Z" fill="#182233" stroke={INK} strokeWidth={4} />
          {[1120, 1170, 1340, 1520, 1575, 1690].map((tx, idx) => (
            <path
              key={idx}
              d={`M ${tx} 465 L ${tx - 16} 465 Q ${tx - 10} 375 ${tx} 345 Q ${tx + 10} 375 ${tx + 16} 465 Z`}
              fill="#111926"
            />
          ))}
        </svg>
      </ParallaxLayer>

      {/* FAR BANK + FLOWING RUBICON RIVER + BOUNDARY STONE */}
      <ParallaxLayer cam={cam} depthFactor={0.82}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Far grassy riverbank */}
          <path d="M -100 540 Q 480 515 1020 545 Q 1540 520 2020 550 L 2020 630 L -100 630 Z" fill="#28352E" stroke={INK} strokeWidth={4.5} />

          {/* Roman Boundary Marker Stone on Far Bank: FINIS ITALIAE */}
          <g transform="translate(1280, 448)">
            <rect x={-48} y={0} width={96} height={124} rx={8} fill="#7B7366" stroke={INK} strokeWidth={4.5} />
            <path d="M -48 16 Q 0 -10 48 16" fill="#8C8375" stroke={INK} strokeWidth={4} />
            <text x={0} y={48} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill="#1E1A16">
              RUBICON
            </text>
            <text x={0} y={76} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={18} fill="#9D2E27">
              ITALY BORDER
            </text>
          </g>

          {/* Distant camp silhouettes on far hills */}
          <polygon points="1540,520 1580,455 1620,520" fill="#3B2E26" stroke={INK} strokeWidth={3.5} />

          {/* THE RUBICON RIVER WATER SURFACE */}
          <rect x={-140} y={605} width={2200} height={240} fill="#1D3A52" stroke={INK} strokeWidth={4.5} />
          {/* Moon reflection column */}
          <ellipse cx={1460} cy={690} rx={70} ry={45} fill="#F5E6B8" opacity={0.14} />

          {/* Flowing animated water ripples */}
          {Array.from({ length: 14 }).map((_, i) => {
            const rx = ((i * 175 + rippleShift) % 2100) - 120;
            const ry = 635 + (i % 4) * 38;
            return (
              <path
                key={i}
                d={`M ${rx} ${ry} Q ${rx + 42} ${ry - 7} ${rx + 84} ${ry}`}
                fill="none"
                stroke="#6DA2C4"
                strokeOpacity={0.45}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            );
          })}

          {/* Drifting night river mist */}
          <ellipse cx={960 + Math.sin(globalFrame * 0.04) * 50} cy={615} rx={720} ry={28} fill="#B8CDE0" opacity={0.11} />
        </svg>
      </ParallaxLayer>

      {/* FOREGROUND BANK + CAMPFIRE + CAESAR WALKING WITH TORCH */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Near muddy/grassy shore */}
          <path d="M -140 760 Q 420 718 960 765 Q 1440 795 2040 865 L 2040 1160 L -140 1160 Z" fill="#352D24" stroke={INK} strokeWidth={5} />
          <path d="M -140 760 Q 420 718 960 765" fill="none" stroke="#4F4334" strokeWidth={8} />

          {/* Crackling Campfire on far left bank */}
          <g transform="translate(215, 845)">
            <ellipse cx={0} cy={12} rx={95} ry={26} fill="#F48E24" opacity={0.2} />
            <rect x={-36} y={4} width={72} height={14} rx={5} fill="#4D331E" stroke={INK} strokeWidth={3.5} transform="rotate(-12)" />
            <rect x={-32} y={6} width={68} height={14} rx={5} fill="#3B2514" stroke={INK} strokeWidth={3.5} transform="rotate(14)" />
            <path d={`M -26 4 Q ${flicker} -62 0 -76 Q ${26 + flicker} -40 26 4 Z`} fill="#F48E24" stroke={INK} strokeWidth={3.5} />
            <path d={`M -14 4 Q ${flicker * 0.5} -42 0 -52 Q 14 -24 14 4 Z`} fill="#FFE074" />
          </g>

          {/* Background legionaries watching quietly on the ridge */}
          <UniversalCharacter profile={CAST.soldier} x={135} y={765} height={360} view="threeQuarter" facing="right" pose="idle" handProp="spear" silhouette silhouetteColor="#171B24" frame={globalFrame} seedOffset={11} />
          <UniversalCharacter profile={CAST.soldier} x={255} y={755} height={340} view="side" facing="right" pose="idle" handProp="spear" silhouette silhouetteColor="#171B24" frame={globalFrame} seedOffset={12} />

          {/* CAESAR walking up to the water's edge carrying a flaming torch */}
          <UniversalCharacter
            profile={CAST.caesar}
            x={caesarX}
            y={825}
            height={470}
            view="threeQuarter"
            facing="right"
            expression={isWalking ? 'thinking' : 'concerned'}
            pose={isWalking ? 'walking' : 'holding'}
            handProp="torch"
            frame={globalFrame}
            isSpeaking
            loudnessPerFrame={loudnessPerFrame}
            heroGlowColor="#F49A30"
            heroGlowSide="right"
            heroGlowIntensity={0.48}
            seedOffset={1}
          />
        </svg>
      </ParallaxLayer>

      {/* FOREGROUND REED SILHOUETTES (Depth blur) */}
      <ParallaxLayer cam={cam} depthFactor={1.55} blurPx={4}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {[1560, 1615, 1690, 1740, 1810].map((rx, idx) => (
            <path
              key={idx}
              d={`M ${rx} 1120 Q ${rx - 18 + Math.sin(globalFrame * 0.08 + idx) * 6} 880 ${rx - 28} 760`}
              fill="none"
              stroke="#0D1118"
              strokeWidth={14}
              strokeLinecap="round"
            />
          ))}
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="dark" />
    </div>
  );
};
