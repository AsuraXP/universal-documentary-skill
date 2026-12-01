import React from 'react';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { VignetteOverlay } from '../ui/Overlays';
import { CharacterProfile } from '../types';
import { progressInRange, pulseWave } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';

const INK = '#0D111A';

const ENGINEER: CharacterProfile = {
  id: 'dsn_eng',
  name: 'DSN Operator',
  role: 'Flight Controller',
  voice: 'lessac',
  skinTone: '#DFB38D',
  hairStyle: 'bun',
  hairColor: '#2B221C',
  glasses: 'rectangular',
  outfit: 'casual',
  outfitPrimary: '#1E3A5F',
  outfitSecondary: '#E2E8F0',
  outfitAccent: '#38BDF8',
};

const COLLEAGUE: CharacterProfile = {
  id: 'dsn_colleague',
  name: 'Systems Analyst',
  role: 'Mission Analyst',
  voice: 'ryan',
  skinTone: '#C89B74',
  hairStyle: 'short',
  hairColor: '#1E1B18',
  glasses: 'none',
  outfit: 'formal',
  outfitPrimary: '#1E293B',
  outfitSecondary: '#334155',
  outfitAccent: '#38BDF8',
};

export const Beat04_ControlRoom: React.FC<{
  localFrame: number;
  globalFrame: number;
  loudnessPerFrame: number[];
}> = ({ localFrame, globalFrame, loudnessPerFrame }) => {
  const { durationFrames, speechStartLocalFrame } = getBeatTiming('beat4_control', 72);
  const punchF = Math.min(durationFrames - 18, Math.max(20, speechStartLocalFrame + 12));

  const cam = evalCamera(localFrame, durationFrames, {
    startScale: 1.0,
    endScale: 1.10,
    startX: 28,
    endX: -22,
    startY: 0,
    endY: -6,
    mode: 'creepPunch',
    punchFrame: punchF,
  });

  const lockReady = localFrame >= punchF;
  const spikeProg = progressInRange(localFrame, 6, punchF + 2);
  const pulse = pulseWave(localFrame, 16, 0.35, 1.0);

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#111927' }}>
      {/* LAYER 0: CONTROL ROOM ARCHITECTURE + TELEMETRY WALL + DESERT WINDOW */}
      <ParallaxLayer cam={cam} depthFactor={0.72}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="ceilingCone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lampGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Matte Slate Acoustic Wall & Seam Lines */}
          <rect x={-140} y={-80} width={2200} height={830} fill="#182234" />
          {[160, 420, 680, 940, 1200, 1460, 1720].map((wx) => (
            <line key={wx} x1={wx} y1={-40} x2={wx} y2={750} stroke="#111A29" strokeWidth={3} />
          ))}
          {/* Ceiling Light Cones */}
          <polygon points="350,-10 510,-10 660,520 200,520" fill="url(#ceilingCone)" />
          <polygon points="940,-10 1100,-10 1260,520 780,520" fill="url(#ceilingCone)" />

          {/* Control Room Floor */}
          <rect x={-140} y={750} width={2200} height={420} fill="#0E1522" stroke={INK} strokeWidth={4.5} />

          {/* LEFT STATUS PLAQUE */}
          <rect x={80} y={120} width={540} height={122} rx={8} fill="#0A121F" stroke={lockReady ? '#22C55E' : '#F59E0B'} strokeWidth={4.5} />
          <circle cx={112} cy={164} r={9} fill={lockReady ? '#22C55E' : '#F59E0B'} opacity={pulse} />
          <text x={368} y={176} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={37} fill={lockReady ? '#22C55E' : '#F59E0B'}>
            {lockReady ? 'VOYAGER 1 — TELEMETRY LOCKED' : 'SCANNING X-BAND CARRIER...'}
          </text>
          <text x={350} y={218} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={25} fill="#94A3B8">
            DSS-14 GOLDSTONE RECEIVER CONSOLE
          </text>

          {/* CENTER TELEMETRY OPERATIONS BOARD (AZIMUTH / ELEVATION / ORBITAL TRACK) */}
          <rect x={645} y={120} width={390} height={240} rx={10} fill="#0A121F" stroke="#334155" strokeWidth={5} />
          <text x={840} y={158} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={24} fill="#38BDF8" letterSpacing="0.06em">
            ANTENNA POINTING &amp; TRAJECTORY
          </text>
          {/* Azimuth Polar Dial */}
          <circle cx={740} cy={258} r={68} fill="#0F1C30" stroke="#1E3A5F" strokeWidth={3} />
          <circle cx={740} cy={258} r={42} fill="none" stroke="#1E3A5F" strokeWidth={2} strokeDasharray="4 4" />
          <line x1={740} y1={258} x2={740 - 48} y2={258 - 40} stroke={lockReady ? '#22C55E' : '#38BDF8'} strokeWidth={3.5} />
          <circle cx={740 - 48} cy={258 - 40} r={5} fill="#F5C43D" />
          {/* Telemetry Specs */}
          <text x={838} y={214} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill="#CBD5E1">
            AZ: 241.8° · EL: 38.4°
          </text>
          <text x={838} y={248} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill="#94A3B8">
            RANGE: 173.1 AU
          </text>
          <text x={838} y={282} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill={lockReady ? '#22C55E' : '#F59E0B'}>
            {lockReady ? 'CARRIER: +6.4 dB' : 'SWEEP: 8.415 GHz'}
          </text>
          <text x={838} y={316} fontFamily="'Patrick Hand', sans-serif" fontSize={20} fill="#64748B">
            2026-11-29 UTC
          </text>

          {/* PANORAMIC OBSERVATION WINDOW OVERLOOKING DESERT 70M DISH */}
          <rect x={1065} y={115} width={730} height={415} rx={12} fill="#070D19" stroke="#334155" strokeWidth={9} />
          {/* Window Mullion */}
          <line x1={1430} y1={115} x2={1430} y2={530} stroke="#263348" strokeWidth={6} />
          {/* Stars & Distant Desert Horizon */}
          {[
            [1135, 165], [1220, 145], [1345, 188], [1510, 150], [1615, 200], [1730, 160],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={2.5} fill="#E2E8F0" opacity={0.8} />
          ))}
          {/* Desert Mountain Ridge */}
          <path d="M 1070 480 L 1185 445 L 1300 472 L 1445 438 L 1605 468 L 1790 450 L 1790 526 L 1070 526 Z" fill="#101827" />
          {/* Detailed Truss Silhouette of 70m Goldstone Dish Lit by Apron Floodlights */}
          <g transform="translate(1595, 455)">
            <ellipse cx={0} cy={64} rx={85} ry={16} fill="#F59E0B" fillOpacity={0.14} />
            <polygon points="-44,64 44,64 20,-18 -20,-18" fill="#1B273A" stroke={INK} strokeWidth={3.5} />
            <g transform="rotate(-26)">
              <path d="M -118 -46 Q 0 28 118 -46 L 98 -68 Q 0 -10 -98 -68 Z" fill="#2A3E5B" stroke={INK} strokeWidth={3.5} />
              <line x1={-60} y1={-55} x2={0} y2={-125} stroke="#475569" strokeWidth={4} />
              <line x1={60} y1={-55} x2={0} y2={-125} stroke="#475569" strokeWidth={4} />
              <circle cx={0} cy={-125} r={7} fill="#38BDF8" />
            </g>
          </g>
        </svg>
      </ParallaxLayer>

      {/* LAYER 1: MIDGROUND COLLEAGUE SILHOUETTE + SERVER RACK BAY */}
      <ParallaxLayer cam={cam} depthFactor={0.88}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Background Analyst Silhouette Observing Dish Window */}
          <UniversalCharacter
            profile={COLLEAGUE}
            x={1525}
            y={750}
            height={365}
            view="threeQuarter"
            facing="left"
            expression="neutral"
            pose="holding"
            frame={globalFrame}
            silhouette={true}
            silhouetteColor="#0C1320"
            noShadow={true}
          />
          {/* Server Rack Cabinet on Far Right */}
          <rect x={1690} y={355} width={155} height={415} rx={6} fill="#141E2F" stroke={INK} strokeWidth={4.5} />
          {[0, 1, 2, 3, 4, 5].map((r) => {
            const ry = 382 + r * 60;
            const blink = ((localFrame + r * 7) % 24) < 12;
            return (
              <g key={r}>
                <rect x={1706} y={ry} width={123} height={44} rx={3} fill="#0B111C" stroke="#263348" strokeWidth={2} />
                <circle cx={1722} cy={ry + 22} r={4} fill={lockReady ? '#22C55E' : '#38BDF8'} />
                <circle cx={1738} cy={ry + 22} r={4} fill={blink ? '#F59E0B' : '#334155'} />
                <line x1={1756} y1={ry + 22} x2={1815} y2={ry + 22} stroke="#1E293B" strokeWidth={4} />
              </g>
            );
          })}
        </svg>
      </ParallaxLayer>

      {/* LAYER 2: FOREGROUND CONSOLE DESK + DUAL MONITORS + HERO ENGINEER */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Ergonomic Rolling Chair */}
          <rect x={445} y={525} width={38} height={180} rx={12} fill="#263142" stroke={INK} strokeWidth={4.5} />
          <rect x={465} y={670} width={160} height={32} rx={10} fill="#334155" stroke={INK} strokeWidth={4.5} />
          <line x1={542} y1={702} x2={542} y2={795} stroke="#475569" strokeWidth={12} />
          <line x1={482} y1={795} x2={602} y2={795} stroke="#1E293B" strokeWidth={10} strokeLinecap="round" />

          {/* HERO SEATED ENGINEER WITH CUSTOM FLIGHT JACKET + HEADSET + MUG */}
          <UniversalCharacter
            profile={ENGINEER}
            x={552}
            y={775}
            height={525}
            view="threeQuarter"
            facing="right"
            expression={lockReady ? 'happy' : 'thinking'}
            pose="sitting"
            frame={globalFrame}
            isSpeaking={localFrame >= speechStartLocalFrame}
            loudnessPerFrame={loudnessPerFrame}
            heroGlowColor={lockReady ? '#22C55E' : '#38BDF8'}
            heroGlowSide="right"
            heroGlowIntensity={0.48}
            seedOffset={9}
            customTorso={
              <g>
                {/* NASA Flight Polo + Collar + Lanyard ID Badge */}
                <path d="M -54 -226 C -64 -180 -60 -116 -46 -104 L 46 -104 C 60 -116 64 -180 54 -226 C 36 -244 -36 -244 -54 -226 Z" fill="#1E3A5F" stroke={INK} strokeWidth={4.2} />
                <polygon points="-14,-232 0,-212 14,-232" fill="#E2E8F0" stroke={INK} strokeWidth={2.5} />
                {/* Shoulder Mission Patch */}
                <circle cx={-38} cy={-186} r={11} fill="#2563EB" stroke="#F5C43D" strokeWidth={2} />
                {/* Lanyard Strap + Security Badge */}
                <path d="M -18 -230 L 6 -165 L 22 -230" fill="none" stroke="#38BDF8" strokeWidth={3.5} />
                <rect x={-4} y={-166} width={22} height={28} rx={3} fill="#F8FAFC" stroke={INK} strokeWidth={2.5} />
                <rect x={0} y={-161} width={14} height={8} fill="#2563EB" />
              </g>
            }
            customHeadgear={
              <g>
                {/* Padded Over-Ear Comms Headset + Glowing Boom Mic */}
                <path d="M -68 -16 A 70 70 0 0 1 68 -16" fill="none" stroke="#334155" strokeWidth={10} />
                <rect x={-78} y={-24} width={22} height={48} rx={8} fill="#1E293B" stroke={INK} strokeWidth={3.5} />
                <rect x={56} y={-24} width={22} height={48} rx={8} fill="#1E293B" stroke={INK} strokeWidth={3.5} />
                <path d="M -64 16 Q -32 42 4 36" fill="none" stroke="#1E293B" strokeWidth={4.5} strokeLinecap="round" />
                <circle cx={6} cy={36} r={5} fill="#38BDF8" stroke={INK} strokeWidth={2.5} />
              </g>
            }
            customHandProp={
              <g transform="translate(86, -158)">
                <rect x={-12} y={-16} width={24} height={28} rx={4} fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
                <path d="M 12 -10 Q 20 -10 20 -2 Q 20 6 12 6" fill="none" stroke={INK} strokeWidth={3} />
              </g>
            }
          />

          {/* Console Desk + Warm Articulated Task Lamp */}
          <polygon points="735,445 785,445 865,625 660,625" fill="url(#lampGlow)" />
          <path d="M 710 625 L 726 485 L 760 442" fill="none" stroke="#64748B" strokeWidth={7} strokeLinecap="round" />
          <polygon points="742,442 782,442 792,462 732,462" fill="#F5C43D" stroke={INK} strokeWidth={3.5} />

          {/* Desk Surface & Keyboard */}
          <rect x={715} y={625} width={775} height={38} rx={8} fill="#334155" stroke={INK} strokeWidth={4.5} />
          <rect x={805} y={613} width={175} height={12} rx={3} fill="#1E293B" stroke={INK} strokeWidth={2.5} />
          <rect x={785} y={663} width={44} height={155} fill="#1E293B" stroke={INK} strokeWidth={4} />
          <rect x={1360} y={663} width={44} height={155} fill="#1E293B" stroke={INK} strokeWidth={4} />

          {/* Monitor Stands */}
          <rect x={935} y={565} width={24} height={60} fill="#1E293B" stroke={INK} strokeWidth={3} />
          <rect x={1265} y={565} width={24} height={60} fill="#1E293B" stroke={INK} strokeWidth={3} />

          {/* MONITOR 1 (PRIMARY): X-BAND CARRIER FFT SPIKE */}
          <g transform="translate(945, 455)">
            <rect x={-165} y={-105} width={330} height={215} rx={10} fill="#08101C" stroke="#475569" strokeWidth={7} />
            <rect x={-148} y={-88} width={296} height={180} rx={4} fill="#0C192C" />
            <line x1={-140} y1={40} x2={140} y2={40} stroke="#1E3A5F" strokeWidth={1.5} />
            <polyline
              points={`-138,38 -84,35 -36,41 -14,${38 - spikeProg * 108} 12,37 64,40 136,36`}
              fill="none"
              stroke={lockReady ? '#22C55E' : '#38BDF8'}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <text x={0} y={76} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={26} fill={lockReady ? '#22C55E' : '#38BDF8'}>
              {lockReady ? 'CARRIER LOCK: +6.4 dB' : 'SEARCHING 8.42 GHz...'}
            </text>
          </g>

          {/* MONITOR 2 (SECONDARY): LIVE PACKET HEX STREAM */}
          <g transform="translate(1280, 465)">
            <rect x={-145} y={-95} width={290} height={195} rx={10} fill="#08101C" stroke="#475569" strokeWidth={7} />
            <rect x={-128} y={-78} width={256} height={160} rx={4} fill="#0B1626" />
            <text x={-114} y={-50} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={20} fill="#38BDF8">
              TELEMETRY STREAM
            </text>
            {[
              'SYNC: 0xEB90 · OK',
              'BITRATE: 160 BPS',
              'AGC: -156.2 dBm',
              lockReady ? 'FRAME: VALIDATED' : 'LOCK: ACQUIRING...',
            ].map((line, i) => (
              <text
                key={i}
                x={-114}
                y={-18 + i * 28}
                fontFamily="'Barlow Condensed', sans-serif"
                fontWeight={600}
                fontSize={20}
                fill={i === 3 && lockReady ? '#22C55E' : '#94A3B8'}
              >
                {line}
              </text>
            ))}
          </g>
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
