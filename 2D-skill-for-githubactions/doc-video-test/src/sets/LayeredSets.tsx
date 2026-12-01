import React from 'react';
import { Easing, interpolate } from 'remotion';
import { StickCharacter } from '../rig/StickCharacter';
import {
  CashStack,
  CoffeeMug,
  HeroChip,
  PendantLamp,
  VelvetPlinth,
  WallCalendar,
  WallClock,
  Whiteboard,
} from '../props/Props';
import { CameraMotion, evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { PendulumStamp, TitleOverlay, VignetteOverlay } from '../ui/Overlays';

const INK = '#111111';

/* ============================================================================
   BEAT 1: DENNY'S DINER BOOTH (Sepia-warm flat lit layered elevation set)
   ============================================================================ */
export const DinerBoothScene: React.FC<{
  localFrame: number;
  globalFrame: number;
  durationFrames: number;
}> = ({ localFrame, globalFrame, durationFrames }) => {
  const camCfg: CameraMotion = {
    startScale: 1.02,
    endScale: 1.14,
    startX: 0,
    endX: -48,
    startY: 0,
    endY: -12,
    mode: 'creepPunch',
    punchFrame: 28,
  };
  const cam = evalCamera(localFrame, durationFrames, camCfg);

  // Dust motes in window light beam (in-world subtle motion)
  const dust = [
    { x: 460, y: 260, r: 4, s: 0.7 },
    { x: 520, y: 340, r: 3, s: 1.1 },
    { x: 590, y: 290, r: 4.5, s: 0.5 },
    { x: 640, y: 410, r: 3.5, s: 0.9 },
    { x: 495, y: 440, r: 3, s: 1.3 },
  ];

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#3B2B20' }}>
      {/* LAYER 0: BACK WALL + FLOOR + WINDOW + LIGHT SHAPES (0.72x parallax) */}
      <ParallaxLayer cam={cam} depthFactor={0.72}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Upper diner wall (warm muted ochre/beige) */}
          <rect x={-120} y={-80} width={2160} height={740} fill="#B89B74" />
          {/* Drawn tile pattern on upper wall (lines one tone darker) */}
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={`vt-${i}`} x1={i * 90 - 40} y1={-40} x2={i * 90 - 40} y2={480} stroke="#A38660" strokeWidth={2.5} />
          ))}
          {Array.from({ length: 8 }).map((_, j) => (
            <line key={`ht-${j}`} x1={-80} y1={j * 68} x2={2040} y2={j * 68} stroke="#A38660" strokeWidth={2.5} />
          ))}

          {/* Wood wainscot lower wall */}
          <rect x={-120} y={450} width={2160} height={220} fill="#6E4726" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 28 }).map((_, i) => (
            <line key={`wp-${i}`} x1={i * 74 - 20} y1={454} x2={i * 74 - 20} y2={668} stroke="#543419" strokeWidth={3} />
          ))}

          {/* Floor band (62% frame height -> y=670) with checker tiles */}
          <rect x={-120} y={670} width={2160} height={500} fill="#8C7456" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 18 }).map((_, col) =>
            Array.from({ length: 5 }).map((__, row) =>
              (col + row) % 2 === 0 ? (
                <rect
                  key={`chk-${col}-${row}`}
                  x={col * 120 - 60}
                  y={672 + row * 92}
                  width={120}
                  height={92}
                  fill="#786248"
                />
              ) : null
            )
          )}

          {/* Diner window with 1993 twilight street view */}
          <g transform="translate(330, 120)">
            <rect x={0} y={0} width={420} height={260} rx={8} fill="#212C3D" stroke={INK} strokeWidth={9} />
            {/* Distant skyline silhouettes */}
            <rect x={16} y={140} width={80} height={112} fill="#18202E" />
            <rect x={110} y={110} width={105} height={142} fill="#161D29" />
            <rect x={235} y={150} width={160} height={102} fill="#18202E" />
            <circle cx={340} cy={65} r={24} fill="#F2DFB3" opacity={0.85} />
            {/* Mullion bars */}
            <line x1={210} y1={0} x2={210} y2={260} stroke={INK} strokeWidth={8} />
            {/* Hand-lettered Neon OPEN sign */}
            <rect x={44} y={42} width={122} height={56} rx={8} fill="#1B2230" stroke="#C33631" strokeWidth={4.5} />
            <text x={105} y={81} textAnchor="middle" fontFamily="'Permanent Marker', sans-serif" fontSize={30} fill="#F2726B">
              OPEN
            </text>
          </g>

          {/* 3 Diagonal window light bands across wall & floor */}
          <polygon points="360,130 490,130 760,670 610,670" fill="#FFE6B0" opacity={0.14} />
          <polygon points="540,130 660,130 930,670 800,670" fill="#FFE6B0" opacity={0.11} />

          {/* Floating dust motes inside window light beam */}
          {dust.map((d, idx) => (
            <circle
              key={idx}
              cx={d.x + Math.sin((localFrame + idx * 12) * 0.08) * 10}
              cy={d.y + Math.cos((localFrame + idx * 9) * 0.06) * 8}
              r={d.r}
              fill="#FFF2CC"
              opacity={0.45}
            />
          ))}

          {/* Wall items: Diner clock + Menu sign */}
          <WallClock x={1000} y={195} r={54} />
          <g transform="translate(1595, 200)">
            <rect x={-160} y={-88} width={320} height={176} rx={6} fill="#26313A" stroke="#6E4726" strokeWidth={8} />
            <rect x={-160} y={-88} width={320} height={176} rx={6} fill="none" stroke={INK} strokeWidth={4.5} />
            <text x={0} y={-36} textAnchor="middle" fontFamily="'Permanent Marker', sans-serif" fontSize={32} fill="#F4F1EA">
              DENNY&apos;S DINER
            </text>
            <text x={0} y={14} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={26} fill="#F0C946">
              COFFEE  95¢
            </text>
            <text x={0} y={54} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={24} fill="#ACBAB7">
              EAST SAN JOSE
            </text>
          </g>
        </svg>
      </ParallaxLayer>

      {/* LAYER 1: FURNITURE + WARM LAMP POOL + HERO CHIP (0.90x parallax) */}
      <ParallaxLayer cam={cam} depthFactor={0.9}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Warm floor light pool under diner booth */}
          <ellipse cx={1280} cy={760} rx={340} ry={66} fill="#FFE2A0" opacity={0.22} />

          {/* Red vinyl diner booth & wood table (right side, clear of Jensen at x=760) */}
          <g transform="translate(1150, 440)">
            {/* Back booth seat */}
            <rect x={230} y={30} width={140} height={290} rx={16} fill="#A32C28" stroke={INK} strokeWidth={4.5} />
            <rect x={244} y={50} width={32} height={180} rx={10} fill="#C33631" stroke={INK} strokeWidth={3} />
            {/* Table leg & pedestal */}
            <rect x={115} y={170} width={34} height={160} fill="#4F5864" stroke={INK} strokeWidth={4.5} />
            <rect x={60} y={322} width={144} height={18} rx={6} fill="#363D47" stroke={INK} strokeWidth={4.5} />
            {/* Table top */}
            <rect x={-10} y={145} width={290} height={32} rx={8} fill="#E4DCCB" stroke={INK} strokeWidth={4.5} />
            {/* Green surface tint cast by Hero Chip */}
            <ellipse cx={110} cy={145} rx={110} ry={16} fill="#8FD23F" opacity={0.35} />
            {/* Diner coffee mug & paper napkin holder */}
            <CoffeeMug x={210} y={145} color="#EAE5D9" />
            <rect x={18} y={102} width={34} height={43} rx={4} fill="#9BA6B2" stroke={INK} strokeWidth={4} />
          </g>

          {/* Hanging pendant lamp above table */}
          <PendantLamp x={1275} y={140} shadeColor="#C33631" />

          {/* Hero Object: Glowing #8FD23F Microchip on Diner Table */}
          <HeroChip x={1260} y={536} scale={1.15} haloOpacity={0.58} label="NV1" />
        </svg>
      </ParallaxLayer>

      {/* LAYER 2: CAST LINE (1.00x parallax) */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Jensen standing cleanly to left of table (x=760, >2.0 body widths from booth & edges) */}
          <StickCharacter
            character="jensen"
            x={760}
            y={772}
            height={560}
            view="threeQuarter"
            facing="right"
            expression="neutral"
            pose="pointing"
            frame={globalFrame}
            isSpeaking={globalFrame >= 2 && globalFrame <= 42}
            heroGlowSide="right"
            heroGlowIntensity={0.48}
            seedOffset={1}
          />
        </svg>
      </ParallaxLayer>

      {/* LAYER 3: BLURRED FOREGROUND PROP CROPPING LEFT EDGE (1.65x parallax + 6px blur) */}
      <ParallaxLayer cam={cam} depthFactor={1.65} blurPx={6}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect x={-30} y={520} width={220} height={600} rx={12} fill="#4D321C" stroke={INK} strokeWidth={6} />
          <circle cx={90} cy={455} r={54} fill="#2B303A" stroke={INK} strokeWidth={6} />
          <rect x={68} y={390} width={44} height={24} fill="#C33631" stroke={INK} strokeWidth={5} />
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="mid" />
    </div>
  );
};

/* ============================================================================
   BEAT 3: BLUEPRINT INSERT SET + STAGED OBJECT BUILD
   (Side-slide stack + $0->$600 counter + APR 1993 pendulum stamp + glow ring)
   ============================================================================ */
export const BlueprintBuildScene: React.FC<{
  localFrame: number;
  durationFrames: number;
}> = ({ localFrame, durationFrames }) => {
  const camCfg: CameraMotion = {
    startScale: 1.0,
    endScale: 1.09,
    startX: 30,
    endX: -22,
    startY: 0,
    endY: -6,
    mode: 'creep',
  };
  const cam = evalCamera(localFrame, durationFrames, camCfg);

  // Side-slide stack: 3 items slide cleanly from the LEFT edge in 5 frames decelerating
  // so they never pass behind the $600 counter on the right; each lands squarely on the workbench!
  const stackStarts = [6, 20, 34];
  const stacks = [
    { targetX: 970, y: 590, label: 'C. PRIEM', tilt: -1.5 },
    { targetX: 660, y: 590, label: 'MALACHOWSKY', tilt: 1.5 },
    { targetX: 350, y: 590, label: 'J. HUANG', tilt: -1 },
  ];

  // Counter: 40 frames (frames 6..46), 60% in first third, holds $600 cleanly
  const counterT = Math.min(1, Math.max(0, (localFrame - 6) / 40));
  const counterProgress = interpolate(counterT, [0, 0.33, 1], [0, 0.6, 1], {
    easing: Easing.out(Easing.cubic),
  });
  const counterVal = Math.round(counterProgress * 600);

  // Glow switch-on ring at frame 42
  const ringP = localFrame >= 42 ? Math.min(1, (localFrame - 42) / 14) : 0;

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#243A52' }}>
      <ParallaxLayer cam={cam} depthFactor={0.85}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Patterned blueprint wall (mid-tone editorial blue so mean brightness sits near 90-105) */}
          <rect x={-120} y={-80} width={2160} height={740} fill="#2A445E" />
          {Array.from({ length: 34 }).map((_, i) => (
            <line key={`bgv-${i}`} x1={i * 64 - 40} y1={-40} x2={i * 64 - 40} y2={660} stroke="#365573" strokeWidth={2.5} />
          ))}
          {Array.from({ length: 12 }).map((_, j) => (
            <line key={`bgh-${j}`} x1={-40} y1={j * 64} x2={2000} y2={j * 64} stroke="#365573" strokeWidth={2.5} />
          ))}

          {/* Drawn overhead spotlight beam */}
          <polygon points="560,-60 1360,-60 1760,680 160,680" fill="#CFE7FF" opacity={0.14} />

          {/* Wooden workbench surface (floor/table line at 60% -> y=648) */}
          <rect x={-120} y={648} width={2160} height={500} fill="#7B5230" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 10 }).map((_, j) => (
            <line key={`wb-${j}`} x1={-80} y1={692 + j * 44} x2={2040} y2={692 + j * 44} stroke="#634022" strokeWidth={3} />
          ))}
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* 3 side-sliding $200 cash stacks entering from left edge */}
          {stacks.map((st, idx) => {
            const sf = localFrame - stackStarts[idx];
            if (sf < 0) return null;
            const slideX = interpolate(sf, [0, 5], [-260, st.targetX], {
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            });
            return (
              <CashStack
                key={idx}
                x={slideX}
                y={st.y}
                amount="$200"
                founderLabel={st.label}
                tilt={st.tilt}
              />
            );
          })}

          {/* Diner check / Total capital plate resting on workbench */}
          <g transform="translate(1480, 535)">
            <rect x={-185} y={-110} width={370} height={240} rx={12} fill="#F4F1EA" stroke={INK} strokeWidth={4.5} />
            <rect x={-185} y={-110} width={370} height={52} rx={10} fill="#2C3E50" stroke={INK} strokeWidth={4.5} />
            <text x={0} y={-74} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#F4F1EA" letterSpacing="0.08em">
              STARTING CAPITAL
            </text>
            <text x={0} y={56} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={122} fill={counterVal >= 600 ? '#4D8E28' : '#111111'}>
              ${counterVal}
            </text>
          </g>

          {/* Hero chip switching on at frame 42 */}
          {localFrame >= 42 && (
            <HeroChip
              x={1480}
              y={280}
              scale={1.1}
              haloOpacity={0.62}
              ringProgress={ringP}
              label="NV1"
            />
          )}
        </svg>
      </ParallaxLayer>

      {/* Damped pendulum stamp ("APR 1993") */}
      <PendulumStamp label="APR 1993" localFrame={localFrame} />
      <VignetteOverlay tone="mid" />
    </div>
  );
};

/* ============================================================================
   BEAT 4A: 1993 STARTUP OFFICE — TWO-SHOT PROFILE SKIT
   ============================================================================ */
export const OfficeTwoShotScene: React.FC<{
  localFrame: number;
  globalFrame: number;
  durationFrames: number;
}> = ({ localFrame, globalFrame, durationFrames }) => {
  const camCfg: CameraMotion = {
    startScale: 1.0,
    endScale: 1.0,
    startX: 0,
    endX: 0,
    startY: 0,
    endY: 0,
    mode: 'lockedDrift',
  };
  const cam = evalCamera(localFrame, durationFrames, camCfg);

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#253242' }}>
      {/* LAYER 0: BACK WALL + FLOOR + NIGHT WINDOW (0.72x) */}
      <ParallaxLayer cam={cam} depthFactor={0.72}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Night corporate/startup wood-paneled wall */}
          <rect x={-80} y={-80} width={2080} height={760} fill="#4A5F73" />
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={`ov-${i}`} x1={i * 88 - 20} y1={-40} x2={i * 88 - 20} y2={670} stroke="#3B4D5E" strokeWidth={3} />
          ))}
          {/* Floor band (y=670 = 62% frame height) with planks */}
          <rect x={-80} y={670} width={2080} height={480} fill="#664E3B" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 10 }).map((_, j) => (
            <line key={`op-${j}`} x1={-40} y1={715 + j * 44} x2={2000} y2={715 + j * 44} stroke="#4F3B2B" strokeWidth={3} />
          ))}

          {/* Window left-center with night view */}
          <g transform="translate(170, 120)">
            <rect x={0} y={0} width={310} height={240} rx={6} fill="#18223A" stroke={INK} strokeWidth={9} />
            <rect x={25} y={135} width={70} height={98} fill="#10182B" />
            <rect x={115} y={100} width={85} height={133} fill="#10182B" />
            <rect x={215} y={145} width={70} height={88} fill="#10182B" />
            <rect x={135} y={120} width={14} height={18} fill="#FFE694" opacity={0.8} />
            <rect x={165} y={150} width={14} height={18} fill="#FFE694" opacity={0.65} />
            <line x1={155} y1={0} x2={155} y2={240} stroke={INK} strokeWidth={7} />
          </g>
          {/* 3 diagonal moonlight bands */}
          <polygon points="190,130 295,130 560,670 435,670" fill="#CFE2F8" opacity={0.14} />
          <polygon points="340,130 450,130 715,670 590,670" fill="#CFE2F8" opacity={0.12} />

          {/* Whiteboard & Wall Calendar */}
          <Whiteboard x={960} y={255} text="NO PLAN B" />
          <WallCalendar x={1560} y={240} month="MAY 1993" day="30 DAYS" />
        </svg>
      </ParallaxLayer>

      {/* LAYER 1: DESK + MUGS + HERO CHIP (0.90x) */}
      <ParallaxLayer cam={cam} depthFactor={0.9}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Warm floor light pool */}
          <ellipse cx={960} cy={760} rx={360} ry={58} fill="#FFE6B0" opacity={0.14} />

          {/* Drafting Desk centered at x=960 (width 400 -> 760..1160) */}
          <g transform="translate(960, 560)">
            <rect x={-170} y={20} width={22} height={170} fill="#4A321F" stroke={INK} strokeWidth={4.5} />
            <rect x={148} y={20} width={22} height={170} fill="#4A321F" stroke={INK} strokeWidth={4.5} />
            <rect x={-200} y={0} width={400} height={28} rx={6} fill="#7B5434" stroke={INK} strokeWidth={4.5} />
            {/* Green tint on desk from Hero Chip */}
            <ellipse cx={0} cy={0} rx={110} ry={12} fill="#8FD23F" opacity={0.35} />
            <CoffeeMug x={-130} y={0} color="#C33631" />
            <CoffeeMug x={135} y={0} color="#F4F1EA" />
          </g>

          <HeroChip x={960} y={518} scale={0.92} haloOpacity={0.54} label="NV1" />
          <PendantLamp x={960} y={100} shadeColor="#2C3E50" />
        </svg>
      </ParallaxLayer>

      {/* LAYER 2: CAST LINE — Two-shot profile facing each other (1.00x) */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Chris on left (x=510), facing right, asking "How long have we got?" */}
          <StickCharacter
            character="chris"
            x={510}
            y={770}
            height={560}
            view="side"
            facing="right"
            expression="concerned"
            pose="talking"
            frame={globalFrame}
            isSpeaking={true}
            heroGlowSide="right"
            heroGlowIntensity={0.22}
            seedOffset={2}
          />
          {/* Jensen on right (x=1410), facing left, deadpan listening */}
          <StickCharacter
            character="jensen"
            x={1410}
            y={770}
            height={560}
            view="side"
            facing="left"
            expression="deadpan"
            pose="idle"
            frame={globalFrame}
            isSpeaking={false}
            heroGlowSide="left"
            heroGlowIntensity={0.25}
            seedOffset={3}
          />
        </svg>
      </ParallaxLayer>

      {/* LAYER 3: BLURRED FOREGROUND FILING CABINET RIGHT EDGE (1.65x + 6px blur) */}
      <ParallaxLayer cam={cam} depthFactor={1.65} blurPx={6}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect x={1765} y={460} width={220} height={660} rx={8} fill="#25313E" stroke={INK} strokeWidth={6} />
          <rect x={1790} y={500} width={170} height={120} rx={4} fill="#314152" stroke={INK} strokeWidth={4} />
          <rect x={1790} y={640} width={170} height={120} rx={4} fill="#314152" stroke={INK} strokeWidth={4} />
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="dark" />
    </div>
  );
};

/* ============================================================================
   BEAT 4B: EARNED CLOSE-UP ON JENSEN ("Thirty days." + Reaction Hold)
   Head ~56% of frame height, dark moody office soft behind, green rim glow
   ============================================================================ */
export const JensenCloseUpScene: React.FC<{
  localFrame: number;
  globalFrame: number;
  durationFrames: number;
}> = ({ localFrame, globalFrame, durationFrames }) => {
  const camCfg: CameraMotion = {
    startScale: 1.0,
    endScale: 1.0,
    startX: 0,
    endX: 0,
    startY: 0,
    endY: 0,
    mode: 'lockedDrift',
  };
  const cam = evalCamera(localFrame, durationFrames, camCfg);
  const isSpeaking = localFrame <= 24; // "Thirty days." finishes ~frame 23, followed by reaction hold!

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#253242' }}>
      {/* Soft blurred office background */}
      <ParallaxLayer cam={cam} depthFactor={0.65} blurPx={7}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <radialGradient id="cuGreenBounce" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8FD23F" stopOpacity={0.28} />
              <stop offset="60%" stopColor="#8FD23F" stopOpacity={0.10} />
              <stop offset="100%" stopColor="#8FD23F" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-60} y={-60} width={2040} height={1200} fill="#3B4E62" />
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={i * 120} y1={0} x2={i * 120} y2={1080} stroke="#2E3D4D" strokeWidth={5} />
          ))}
          {/* Smooth radial green ambient bounce (no hard oval edge) */}
          <circle cx={340} cy={720} r={540} fill="url(#cuGreenBounce)" />
          <WallCalendar x={1540} y={320} month="MAY 1993" day="30 DAYS" />
        </svg>
      </ParallaxLayer>

      {/* Earned Close-up character (head ~58% of frame height) */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <StickCharacter
            character="jensen"
            x={960}
            y={1825}
            height={1760}
            view="threeQuarter"
            facing="left"
            expression="deadpan"
            pose="idle"
            frame={globalFrame}
            isSpeaking={isSpeaking}
            heroGlowSide="left"
            heroGlowIntensity={0.48}
            seedOffset={4}
          />
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="dark" />
    </div>
  );
};

/* ============================================================================
   BEAT 5: [TITLE] OVER LIVE HERO SCENE ("WHY NVIDIA / RAN ON / PANIC")
   ============================================================================ */
export const TitleHeroScene: React.FC<{
  localFrame: number;
  globalFrame: number;
  durationFrames: number;
}> = ({ localFrame, globalFrame, durationFrames }) => {
  const camCfg: CameraMotion = {
    startScale: 1.0,
    endScale: 1.08,
    startX: 0,
    endX: 0,
    startY: 0,
    endY: -10,
    mode: 'creep',
  };
  const cam = evalCamera(localFrame, durationFrames, camCfg);

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#1B283C' }}>
      {/* Patterned dark museum/lab gallery backdrop */}
      <ParallaxLayer cam={cam} depthFactor={0.75}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <radialGradient id="titleBgGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8FD23F" stopOpacity={0.28} />
              <stop offset="65%" stopColor="#8FD23F" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#8FD23F" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-100} y={-80} width={2120} height={820} fill="#273A54" />
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={`tv-${i}`} x1={i * 90 - 40} y1={-40} x2={i * 90 - 40} y2={740} stroke="#324969" strokeWidth={3} />
          ))}
          {/* Floor band (65% -> y=700) */}
          <rect x={-100} y={700} width={2120} height={460} fill="#2F3B4D" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 16 }).map((_, col) => (
            <line key={`tf-${col}`} x1={col * 140 - 40} y1={700} x2={col * 140 - 220} y2={1120} stroke="#232D3B" strokeWidth={3} />
          ))}

          {/* Green surface tint behind hero plinth */}
          <circle cx={960} cy={610} r={520} fill="url(#titleBgGlow)" />
          {/* Overhead spotlight cone */}
          <polygon points="740,-40 1180,-40 1440,740 480,740" fill="#D5F5B8" opacity={0.11} />
        </svg>
      </ParallaxLayer>

      {/* Velvet plinth + Hero Microchip + Jensen standing to the left */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <VelvetPlinth x={960} y={720} />
          <HeroChip x={960} y={640} scale={1.38} haloOpacity={0.62} label="NV1" />
          {/* Jensen standing cleanly to left of velvet rope post (x=440 -> >320px clear of rope post at 770) */}
          <StickCharacter
            character="jensen"
            x={440}
            y={820}
            height={520}
            view="threeQuarter"
            facing="right"
            expression="deadpan"
            pose="idle"
            frame={globalFrame}
            isSpeaking={false}
            heroGlowSide="right"
            heroGlowIntensity={0.45}
            seedOffset={5}
          />
        </svg>
      </ParallaxLayer>

      {/* Title Card laid right over the live hero scene */}
      <TitleOverlay
        localFrame={localFrame}
        lines={[
          { text: 'WHY NVIDIA' },
          { text: 'RAN ON' },
          { text: 'PANIC', accent: true },
        ]}
      />

      <VignetteOverlay tone="dark" />
    </div>
  );
};
