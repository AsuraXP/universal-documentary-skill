import React from 'react';
import timings from '../timings.json';

export type CharacterId = 'jensen' | 'chris';
export type ViewAngle = 'front' | 'threeQuarter' | 'side' | 'back';
export type Expression =
  | 'neutral'
  | 'happy'
  | 'surprised'
  | 'thinking'
  | 'concerned'
  | 'deadpan'
  | 'panic';
export type Pose =
  | 'idle'
  | 'talking'
  | 'pointing'
  | 'holding'
  | 'walking'
  | 'shrugging';
export type MouthShape = 'closed' | 'smallO' | 'tallO' | 'wideOpen' | 'smile';

export interface StickCharacterProps {
  character: CharacterId;
  x?: number;
  y?: number; // feet baseline y
  height?: number; // visual height in px (default 420)
  view?: ViewAngle;
  facing?: 'left' | 'right';
  expression?: Expression;
  pose?: Pose;
  frame: number;
  isSpeaking?: boolean;
  heroGlowSide?: 'left' | 'right' | 'none';
  heroGlowIntensity?: number; // 0..1
  headOnlyScale?: number; // for close-up framing checks
  seedOffset?: number;
}

const INK = '#111111';

export function getMouthShapeForFrame(
  globalFrame: number,
  isSpeaking: boolean,
  expression: Expression
): MouthShape {
  if (!isSpeaking) {
    if (expression === 'happy') return 'smile';
    if (expression === 'surprised') return 'smallO';
    return 'closed';
  }
  const loudArr = timings.loudnessPerFrame;
  // Hold mouth shapes 2-3 frames each and never repeat the exact same shape twice running
  const bucket = Math.floor(globalFrame / 2);
  const fIdx = Math.min(loudArr.length - 1, Math.max(0, bucket * 2));
  const loudness = loudArr[fIdx] ?? 0;
  if (loudness < 0.06) {
    return expression === 'happy' ? 'smile' : 'closed';
  }
  const shapes: MouthShape[] =
    loudness > 0.62
      ? ['wideOpen', 'tallO', 'smallO']
      : loudness > 0.30
        ? ['tallO', 'smallO', 'smile']
        : ['smallO', 'closed', 'smile'];
  const prevBucket = Math.max(0, bucket - 1);
  const pick = shapes[bucket % shapes.length];
  const prevPick = shapes[prevBucket % shapes.length];
  if (pick === prevPick && shapes.length > 1) {
    return shapes[(bucket + 1) % shapes.length];
  }
  return pick;
}

export const StickCharacter: React.FC<StickCharacterProps> = ({
  character,
  x = 0,
  y = 0,
  height = 420,
  view = 'threeQuarter',
  facing = 'right',
  expression = 'neutral',
  pose = 'idle',
  frame,
  isSpeaking = false,
  heroGlowSide = 'none',
  heroGlowIntensity = 0.55,
  seedOffset = 0,
}) => {
  const scale = height / 420;
  const dir = facing === 'left' ? -1 : 1;

  // Idle life: breathing bob + blink every ~96 frames (never frame 0!)
  const breatheY = Math.sin((frame + seedOffset * 17) * 0.11) * 2.2;
  const blinkCycle = (frame + seedOffset * 31) % 96;
  const isBlinking = frame > 0 && blinkCycle >= 74 && blinkCycle <= 77;

  // Subtle head tilt when speaking (5-9 degrees) or thinking
  const headTilt = isSpeaking
    ? Math.sin(frame * 0.28) * 5.5
    : expression === 'thinking'
      ? -5
      : expression === 'deadpan'
        ? 0
        : Math.sin((frame + seedOffset) * 0.07) * 1.5;

  // Walking scissor
  const walkPhase = pose === 'walking' ? Math.sin(frame * 0.45) * 18 : 0;

  // Arm gesture wave when talking or pointing
  const gesturePhase = isSpeaking ? Math.sin(frame * 0.35) * 16 : 0;

  const mouth = getMouthShapeForFrame(frame, isSpeaking, expression);

  // Palette per character (3 clothing layers + shade + highlight + outline)
  const isJensen = character === 'jensen';
  const skinBase = isJensen ? '#F0C8A4' : '#F4D1B4';
  const skinShade = isJensen ? '#D7A47B' : '#DBA986';
  const hairBase = isJensen ? '#2A2D34' : '#5E3D28';
  const hairHighlight = isJensen ? '#6E7685' : '#855B3E';

  const strokeW = 4.5 / scale; // keeps 4.5px constant outline feel at 1080p!
  const clampedStroke = Math.max(3.6, Math.min(5.2, strokeW));

  // Head offset by view
  const eyeShiftX =
    view === 'front' ? 0 : view === 'threeQuarter' ? 12 : view === 'side' ? 22 : 0;
  const showFace = view !== 'back';
  const zipperShiftX =
    view === 'front' ? 1 : view === 'threeQuarter' ? 14 : view === 'side' ? 28 : 1;

  // Unique gradient IDs per instance
  const uid = `${character}-${seedOffset}-${view}`;

  // Shadow ellipse dimensions (1.15 body widths wide, offset away from key light)
  const shadowOffsetX = heroGlowSide === 'right' ? -22 : 22;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={`headGrad-${uid}`} cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor={skinBase} />
          <stop offset="72%" stopColor={skinBase} />
          <stop offset="100%" stopColor={skinShade} />
        </radialGradient>
        <linearGradient id={`rimGreen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8FD23F" stopOpacity={heroGlowIntensity} />
          <stop offset="50%" stopColor="#8FD23F" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ground cast shadow ellipse */}
      <ellipse
        cx={shadowOffsetX}
        cy={2}
        rx={72}
        ry={14}
        fill="#000000"
        opacity={0.36}
      />

      {/* Flip horizontally based on facing direction (keep text/badges unflipped if needed) */}
      <g transform={`scale(${dir}, 1) translate(0, ${breatheY})`}>
        {/* LEGS (22-25% of 420px = ~100px) */}
        <g stroke={INK} strokeWidth={clampedStroke * 1.15} strokeLinecap="round">
          <line x1={-16} y1={-106} x2={-22 - walkPhase} y2={-6} />
          <line x1={16} y1={-106} x2={22 + walkPhase} y2={-6} />
        </g>
        {/* Shoes (small dark ovals) */}
        <ellipse cx={-20 - walkPhase} cy={-4} rx={15} ry={7} fill="#1A1D24" stroke={INK} strokeWidth={clampedStroke * 0.8} />
        <ellipse cx={26 + walkPhase} cy={-4} rx={15} ry={7} fill="#1A1D24" stroke={INK} strokeWidth={clampedStroke * 0.8} />

        {/* BACK ARM (when gesturing / pointing / holding) */}
        {pose !== 'idle' && (
          <g>
            <path
              d={
                pose === 'pointing'
                  ? `M 38 -204 Q 72 -210 104 -226`
                  : pose === 'shrugging'
                    ? `M 38 -202 Q 66 -190 74 -218`
                    : `M 34 -202 Q 62 ${-184 - gesturePhase * 0.5} 78 ${-196 - gesturePhase}`
              }
              fill="none"
              stroke={INK}
              strokeWidth={clampedStroke}
              strokeLinecap="round"
            />
            <circle
              cx={pose === 'pointing' ? 106 : pose === 'shrugging' ? 75 : 80}
              cy={pose === 'pointing' ? -227 : pose === 'shrugging' ? -220 : -196 - gesturePhase}
              r={8.5}
              fill={skinBase}
              stroke={INK}
              strokeWidth={clampedStroke * 0.8}
            />
          </g>
        )}

        {/* TORSO EGG (~136px wide x 134px tall, matching head width ~140px) */}
        {isJensen ? (
          <g>
            {/* Layer 1: White collared inner shirt */}
            <path
              d="M -54 -226 C -64 -180 -60 -116 -46 -104 L 46 -104 C 60 -116 64 -180 54 -226 C 36 -244 -36 -244 -54 -226 Z"
              fill="#EAE6DC"
              stroke={INK}
              strokeWidth={clampedStroke}
            />
            {/* Layer 2: Charcoal crew tee */}
            <path
              d="M -46 -222 C -54 -178 -50 -116 -40 -106 L 40 -106 C 50 -116 54 -178 46 -222 C 26 -234 -26 -234 -46 -222 Z"
              fill="#2B2E35"
              stroke={INK}
              strokeWidth={clampedStroke * 0.7}
            />
            {/* Layer 3: Signature Black Leather Jacket (left & right panels, lapels, zip, pockets, hem) */}
            <path
              d="M -58 -226 C -68 -182 -64 -116 -48 -102 L -6 -102 L -6 -226 C -26 -236 -44 -236 -58 -226 Z"
              fill="#1E2026"
              stroke={INK}
              strokeWidth={clampedStroke}
            />
            <path
              d="M 58 -226 C 68 -182 64 -116 48 -102 L 8 -102 L 8 -226 C 26 -236 44 -236 58 -226 Z"
              fill="#252830"
              stroke={INK}
              strokeWidth={clampedStroke}
            />
            {/* Jacket hem band */}
            <rect x={-50} y={-114} width={100} height={13} rx={4} fill="#15171C" stroke={INK} strokeWidth={clampedStroke * 0.85} />
            {/* Collar & lapels */}
            <polygon points="-24,-236 -4,-226 -14,-198 -34,-214" fill="#2E323C" stroke={INK} strokeWidth={clampedStroke * 0.75} />
            <polygon points="24,-236 6,-226 16,-198 34,-214" fill="#2E323C" stroke={INK} strokeWidth={clampedStroke * 0.75} />
            {/* Silver zipper seam & pocket */}
            {view !== 'back' && (
              <>
                <line x1={zipperShiftX} y1={-218} x2={zipperShiftX} y2={-114} stroke="#8D95A5" strokeWidth={2.5} strokeDasharray="4 3" />
                <line x1={Math.min(46, zipperShiftX + 18)} y1={-152} x2={Math.min(54, zipperShiftX + 38)} y2={-152} stroke="#8D95A5" strokeWidth={2.5} />
              </>
            )}
            {/* Thin white leather streak highlights */}
            <path d="M -46 -208 Q -52 -176 -44 -144" fill="none" stroke="#FFFFFF" strokeOpacity={0.32} strokeWidth={3} strokeLinecap="round" />
            <path d="M 46 -202 Q 52 -172 46 -150" fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Chris (Co-founder): Layer 1 Light blue dress shirt + collar */}
            <path
              d="M -56 -226 C -66 -180 -62 -116 -46 -104 L 46 -104 C 62 -116 66 -180 56 -226 C 36 -244 -36 -244 -56 -226 Z"
              fill="#C7D7E2"
              stroke={INK}
              strokeWidth={clampedStroke}
            />
            {/* Layer 2: Muted Teal Knit Sweater Vest with fold lines */}
            <path
              d="M -50 -216 C -58 -176 -54 -116 -42 -106 L 42 -106 C 54 -116 58 -176 50 -216 L 20 -226 L 0 -196 L -20 -226 Z"
              fill="#4A6B6E"
              stroke={INK}
              strokeWidth={clampedStroke}
            />
            {/* Layer 3: Hem band, buttons, knit folds, ID badge */}
            <rect x={-44} y={-115} width={88} height={11} rx={3} fill="#365052" stroke={INK} strokeWidth={clampedStroke * 0.8} />
            <path d="M -32 -164 Q -16 -158 -6 -164" fill="none" stroke="#2F4648" strokeWidth={2.6} strokeLinecap="round" />
            <path d="M 14 -146 Q 28 -140 38 -148" fill="none" stroke="#2F4648" strokeWidth={2.6} strokeLinecap="round" />
            {/* Shirt collar */}
            <polygon points="-18,-236 0,-212 -22,-206" fill="#E3EDF3" stroke={INK} strokeWidth={clampedStroke * 0.7} />
            <polygon points="18,-236 0,-212 22,-206" fill="#E3EDF3" stroke={INK} strokeWidth={clampedStroke * 0.7} />
            {/* Pocket badge */}
            <rect x={16} y={-186} width={20} height={14} rx={2} fill="#F4F1EA" stroke={INK} strokeWidth={2.2} />
            <rect x={19} y={-183} width={14} height={4} fill="#C33631" />
          </g>
        )}

        {/* FRONT ARM (rests neatly or gestures) */}
        <g>
          {pose === 'idle' || pose === 'walking' ? (
            <path
              d="M -46 -206 Q -54 -168 -46 -136"
              fill="none"
              stroke={INK}
              strokeWidth={clampedStroke}
              strokeLinecap="round"
            />
          ) : (
            <g>
              <path
                d={
                  pose === 'shrugging'
                    ? `M -46 -204 Q -72 -188 -78 -216`
                    : `M -46 -204 Q -68 ${-176 + gesturePhase * 0.4} -62 ${-148 + gesturePhase * 0.5}`
                }
                fill="none"
                stroke={INK}
                strokeWidth={clampedStroke}
                strokeLinecap="round"
              />
              <circle
                cx={pose === 'shrugging' ? -79 : -62}
                cy={pose === 'shrugging' ? -218 : -146 + gesturePhase * 0.5}
                r={8.5}
                fill={skinBase}
                stroke={INK}
                strokeWidth={clampedStroke * 0.8}
              />
            </g>
          )}
        </g>

        {/* HEAD GROUP (large circle ~144px diameter, rich vignette + shade crescent + rim light) */}
        <g transform={`translate(0, -316) rotate(${headTilt}, 0, 68)`}>
          {/* Base head circle */}
          <circle
            cx={0}
            cy={0}
            r={72}
            fill={`url(#headGrad-${uid})`}
            stroke={INK}
            strokeWidth={clampedStroke}
          />
          {/* Soft shade crescent on back edge */}
          <path
            d="M -48 -52 A 70 70 0 0 0 -48 52 A 56 64 0 0 1 -48 -52 Z"
            fill={skinShade}
            opacity={0.45}
          />
          {/* Subtle warm rim light on key edge */}
          <path
            d="M 42 -54 A 68 68 0 0 1 56 38"
            fill="none"
            stroke="#FFF4E0"
            strokeOpacity={0.55}
            strokeWidth={5}
            strokeLinecap="round"
          />

          {/* Hero green glow falling onto face within 1 body width */}
          {heroGlowSide !== 'none' && (
            <circle
              cx={0}
              cy={0}
              r={70}
              fill={`url(#rimGreen-${uid})`}
              transform={
                (heroGlowSide === 'right' && dir === 1) ||
                (heroGlowSide === 'left' && dir === -1)
                  ? 'scale(-1, 1)'
                  : ''
              }
            />
          )}

          {/* HAIR CAP + STRAND LINES + HIGHLIGHT BAND */}
          {isJensen ? (
            <g>
              {view === 'back' ? (
                <>
                  <path
                    d="M -69 16 A 72 72 0 1 1 69 16 C 44 40 -44 40 -69 16 Z"
                    fill={hairBase}
                    stroke={INK}
                    strokeWidth={clampedStroke}
                  />
                  <path d="M -36 -44 C -8 -56 22 -54 44 -38" fill="none" stroke={hairHighlight} strokeWidth={5} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path
                    d="M -69 -14 C -72 -62 -24 -80 28 -72 C 58 -68 72 -44 68 -20 C 44 -34 10 -34 -22 -24 C -44 -18 -58 -6 -69 -14 Z"
                    fill={hairBase}
                    stroke={INK}
                    strokeWidth={clampedStroke}
                  />
                  {/* Silver streak highlight band */}
                  <path
                    d="M -38 -52 C -8 -62 24 -58 46 -44"
                    fill="none"
                    stroke={hairHighlight}
                    strokeWidth={5.5}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -22 -40 C 2 -46 24 -44 40 -36"
                    fill="none"
                    stroke="#A4ACB8"
                    strokeOpacity={0.6}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          ) : (
            <g>
              {view === 'back' ? (
                <>
                  <path
                    d="M -69 16 A 72 72 0 1 1 69 16 C 44 40 -44 40 -69 16 Z"
                    fill={hairBase}
                    stroke={INK}
                    strokeWidth={clampedStroke}
                  />
                  <path d="M -32 -44 C -4 -56 22 -54 42 -38" fill="none" stroke={hairHighlight} strokeWidth={5} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path
                    d="M -70 -10 C -74 -58 -36 -78 14 -76 C 52 -74 72 -50 66 -22 C 42 -36 14 -38 -18 -28 C -44 -20 -56 2 -70 -10 Z"
                    fill={hairBase}
                    stroke={INK}
                    strokeWidth={clampedStroke}
                  />
                  <path
                    d="M -32 -54 C -4 -62 26 -58 46 -44"
                    fill="none"
                    stroke={hairHighlight}
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          )}

          {/* FACE FEATURES: eyes, brows, mouth (no nose, no ears) */}
          {showFace && (
            <g transform={`translate(${eyeShiftX}, 0)`}>
              {/* EYES */}
              {isBlinking ? (
                <g stroke={INK} strokeWidth={3.8} strokeLinecap="round">
                  <line x1={-22} y1={-4} x2={-8} y2={-4} />
                  <line x1={12} y1={-4} x2={26} y2={-4} />
                </g>
              ) : expression === 'surprised' || expression === 'panic' ? (
                <g>
                  <circle cx={-14} cy={-4} r={7.5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
                  <circle cx={-13} cy={-4} r={3.2} fill={INK} />
                  <circle cx={18} cy={-4} r={7.5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
                  <circle cx={19} cy={-4} r={3.2} fill={INK} />
                </g>
              ) : (
                <g fill={INK}>
                  <ellipse cx={-14} cy={-4} rx={5.2} ry={7.4} />
                  <ellipse cx={18} cy={-4} rx={5.2} ry={7.4} />
                  {/* Tiny eye catchlights */}
                  <circle cx={-12.5} cy={-6.5} r={1.8} fill="#FFFFFF" />
                  <circle cx={19.5} cy={-6.5} r={1.8} fill="#FFFFFF" />
                </g>
              )}

              {/* SIGNATURE GLASSES for Jensen */}
              {isJensen && (
                <g fill="none" stroke="#1E222B" strokeWidth={3.4}>
                  <rect x={-28} y={-16} width={26} height={22} rx={4} fill="#FFFFFF" fillOpacity={0.08} />
                  <rect x={4} y={-16} width={view === 'side' ? 22 : 26} height={22} rx={4} fill="#FFFFFF" fillOpacity={0.08} />
                  <line x1={-2} y1={-7} x2={4} y2={-7} />
                  <line x1={view === 'side' ? -46 : -42} y1={-8} x2={-28} y2={-8} />
                </g>
              )}

              {/* FLOATING BROWS */}
              {expression === 'concerned' || expression === 'thinking' ? (
                <g stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none">
                  <path d="M -24 -22 Q -14 -26 -6 -20" />
                  <path d="M 10 -20 Q 18 -26 28 -22" />
                </g>
              ) : expression === 'deadpan' ? (
                <g stroke={INK} strokeWidth={3.8} strokeLinecap="round">
                  <line x1={-24} y1={-22} x2={-6} y2={-22} />
                  <line x1={10} y1={-22} x2={28} y2={-22} />
                </g>
              ) : expression === 'surprised' ? (
                <g stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none">
                  <path d="M -24 -27 Q -14 -34 -6 -27" />
                  <path d="M 10 -27 Q 18 -34 28 -27" />
                </g>
              ) : (
                <g stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none">
                  <path d="M -24 -23 Q -14 -27 -6 -23" />
                  <path d="M 10 -23 Q 18 -27 28 -23" />
                </g>
              )}

              {/* 5 MOUTH DRAWINGS (closed, smallO, tallO, wideOpen, smile) */}
              {mouth === 'closed' && (
                <path
                  d={
                    expression === 'concerned'
                      ? 'M -10 30 Q 2 22 14 30'
                      : expression === 'thinking'
                        ? 'M -8 29 L 13 24'
                        : 'M -10 28 Q 2 29 14 27'
                  }
                  fill="none"
                  stroke={INK}
                  strokeWidth={3.8}
                  strokeLinecap="round"
                />
              )}
              {mouth === 'smile' && (
                <path
                  d="M -12 24 Q 2 35 16 24"
                  fill="none"
                  stroke={INK}
                  strokeWidth={3.8}
                  strokeLinecap="round"
                />
              )}
              {mouth === 'smallO' && (
                <ellipse
                  cx={2}
                  cy={28}
                  rx={6.5}
                  ry={7.5}
                  fill="#4A1A1A"
                  stroke={INK}
                  strokeWidth={3.4}
                />
              )}
              {mouth === 'tallO' && (
                <ellipse
                  cx={2}
                  cy={29}
                  rx={8}
                  ry={11}
                  fill="#4A1A1A"
                  stroke={INK}
                  strokeWidth={3.4}
                />
              )}
              {mouth === 'wideOpen' && (
                <path
                  d="M -11 22 L 15 22 C 16 38 -12 38 -11 22 Z"
                  fill="#4A1A1A"
                  stroke={INK}
                  strokeWidth={3.4}
                />
              )}

              {/* Emotion symbol mark for panic/concerned */}
              {expression === 'panic' && (
                <path
                  d="M 46 -32 C 52 -24 54 -14 48 -10 C 42 -10 42 -22 46 -32 Z"
                  fill="#78C2E8"
                  stroke={INK}
                  strokeWidth={2.5}
                />
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
