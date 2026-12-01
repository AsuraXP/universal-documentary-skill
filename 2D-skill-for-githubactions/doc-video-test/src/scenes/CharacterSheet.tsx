import React from 'react';
import { EMBEDDED_FONT_CSS } from '../fonts';
import { StickCharacter, Expression, Pose } from '../rig/StickCharacter';
import { HeroChip } from '../props/Props';

const SWATCHES = [
  { name: 'Hero Accent', hex: '#8FD23F' },
  { name: 'Accent Body', hex: '#64A14B' },
  { name: 'Leather', hex: '#1E2026' },
  { name: 'Knit Teal', hex: '#4A6B6E' },
  { name: 'Diner Red', hex: '#C33631' },
  { name: 'Wood', hex: '#6E4726' },
  { name: 'Paper', hex: '#F4F1EA' },
  { name: 'Slate', hex: '#2C3E50' },
];

export const CharacterSheet: React.FC = () => {
  const expressions: Expression[] = [
    'neutral',
    'happy',
    'surprised',
    'thinking',
    'concerned',
    'deadpan',
  ];
  const poses: Pose[] = ['idle', 'talking', 'pointing', 'shrugging'];

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: '#EAE4D5',
        position: 'relative',
        fontFamily: "'Patrick Hand', sans-serif",
      }}
    >
      <style>{EMBEDDED_FONT_CSS}</style>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* Subtle drafting paper grid */}
        {Array.from({ length: 32 }).map((_, i) => (
          <line key={`v-${i}`} x1={i * 64} y1={0} x2={i * 64} y2={1080} stroke="#DDD5C2" strokeWidth={2} />
        ))}
        {Array.from({ length: 18 }).map((_, j) => (
          <line key={`h-${j}`} x1={0} y1={j * 64} x2={1920} y2={j * 64} stroke="#DDD5C2" strokeWidth={2} />
        ))}

        {/* Header */}
        <rect x={44} y={30} width={1832} height={74} rx={8} fill="#2C3E50" stroke="#111111" strokeWidth={4.5} />
        <text x={80} y={80} fontFamily="'Permanent Marker', sans-serif" fontSize={36} fill="#F4F1EA">
          CHARACTER &amp; HERO OBJECT SHEET — WHY NVIDIA RAN ON PANIC
        </text>
        <text x={1840} y={78} textAnchor="end" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#8FD23F">
          10S FAST TEST | 1920x1080
        </text>

        {/* SECTION 1: MAIN CHARACTER VIEWS (Jensen: Front large, 3/4, Side, Back) */}
        <rect x={44} y={124} width={960} height={470} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={72} y={164} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#2C3E50">
          JENSEN HUANG — FOUR VIEWS (FRONT / 3-QUARTER / SIDE / BACK)
        </text>
        <StickCharacter character="jensen" x={190} y={530} height={360} view="front" facing="right" expression="neutral" pose="idle" frame={10} seedOffset={1} />
        <text x={190} y={572} textAnchor="middle" fontSize={22} fill="#111111">FRONT</text>

        <StickCharacter character="jensen" x={420} y={530} height={320} view="threeQuarter" facing="right" expression="deadpan" pose="idle" frame={10} seedOffset={2} />
        <text x={420} y={572} textAnchor="middle" fontSize={22} fill="#111111">3/4 VIEW</text>

        <StickCharacter character="jensen" x={650} y={530} height={320} view="side" facing="right" expression="neutral" pose="idle" frame={10} seedOffset={3} />
        <text x={650} y={572} textAnchor="middle" fontSize={22} fill="#111111">SIDE</text>

        <StickCharacter character="jensen" x={870} y={530} height={320} view="back" facing="right" expression="neutral" pose="idle" frame={10} seedOffset={4} />
        <text x={870} y={572} textAnchor="middle" fontSize={22} fill="#111111">BACK</text>

        {/* SECTION 2: SIX EXPRESSIONS */}
        <rect x={1028} y={124} width={848} height={260} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={1054} y={162} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#2C3E50">
          SIX EXPRESSIONS (EYES OPEN + MOUTH)
        </text>
        {expressions.map((exp, i) => (
          <g key={exp}>
            <StickCharacter
              character="jensen"
              x={1108 + i * 136}
              y={336}
              height={165}
              view="front"
              facing="right"
              expression={exp}
              pose="idle"
              frame={10}
              isSpeaking={exp === 'thinking'}
              seedOffset={10 + i}
            />
            <text x={1108 + i * 136} y={366} textAnchor="middle" fontSize={19} fill="#111111">
              {exp.toUpperCase()}
            </text>
          </g>
        ))}

        {/* SECTION 3: FOUR POSES + PALETTE SWATCHES */}
        <rect x={1028} y={404} width={848} height={280} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={1054} y={442} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#2C3E50">
          FOUR POSES &amp; PALETTE SWATCHES
        </text>
        {poses.map((p, i) => (
          <g key={p}>
            <StickCharacter
              character="jensen"
              x={1125 + i * 130}
              y={642}
              height={195}
              view="threeQuarter"
              facing="right"
              expression="neutral"
              pose={p}
              frame={14}
              isSpeaking={p === 'talking'}
              seedOffset={20 + i}
            />
            <text x={1125 + i * 130} y={668} textAnchor="middle" fontSize={18} fill="#111111">
              {p.toUpperCase()}
            </text>
          </g>
        ))}
        {/* Swatches column */}
        {SWATCHES.map((sw, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const sx = 1610 + col * 124;
          const sy = 468 + row * 52;
          return (
            <g key={sw.name}>
              <rect x={sx} y={sy} width={36} height={36} rx={6} fill={sw.hex} stroke="#111111" strokeWidth={3} />
              <text x={sx + 44} y={sy + 24} fontSize={16} fill="#111111">{sw.hex}</text>
            </g>
          );
        })}

        {/* SECTION 4: SUPPORTING CAST LINE-UP + HERO OBJECT */}
        <rect x={44} y={614} width={960} height={422} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={72} y={654} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#2C3E50">
          SUPPORTING CAST LINE-UP &amp; HERO OBJECT
        </text>
        <StickCharacter character="chris" x={230} y={975} height={310} view="threeQuarter" facing="right" expression="concerned" pose="talking" frame={12} isSpeaking={false} seedOffset={30} />
        <text x={230} y={1012} textAnchor="middle" fontSize={22} fill="#111111">CHRIS (CO-FOUNDER)</text>

        <StickCharacter character="chris" x={460} y={975} height={310} view="side" facing="left" expression="neutral" pose="idle" frame={12} seedOffset={31} />
        <text x={460} y={1012} textAnchor="middle" fontSize={22} fill="#111111">CHRIS (SIDE VIEW)</text>

        {/* Hero Object on dark card */}
        <rect x={640} y={690} width={330} height={305} rx={12} fill="#162030" stroke="#111111" strokeWidth={4.5} />
        <HeroChip x={805} y={830} scale={1.35} haloOpacity={0.62} label="NV1" />
        <text x={805} y={972} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={24} fill="#8FD23F">
          HERO OBJECT: NV1 CHIP (#8FD23F)
        </text>

        {/* Technical notes panel bottom-right */}
        <rect x={1028} y={704} width={848} height={332} rx={10} fill="#2C3E50" stroke="#111111" strokeWidth={4.5} />
        <text x={1060} y={752} fontFamily="'Permanent Marker', sans-serif" fontSize={30} fill="#F4F1EA">
          RIG &amp; STAGING CHECKS
        </text>
        <text x={1060} y={802} fontSize={24} fill="#EAE4D5">• Outline: constant 4.5 px dark ink (#111111) at 1080p</text>
        <text x={1060} y={844} fontSize={24} fill="#EAE4D5">• 3 clothing layers + shade crescent + rim highlight on every cast member</text>
        <text x={1060} y={886} fontSize={24} fill="#EAE4D5">• Clearance: &gt;= 1.0 body width to walls, &gt;= 1.2x center-to-center spacing</text>
        <text x={1060} y={928} fontSize={24} fill="#EAE4D5">• Mouth shapes driven from per-frame voiceover RMS loudness curve</text>
        <text x={1060} y={970} fontSize={24} fill="#8FD23F">• Accent color #8FD23F reserved strictly for Hero Chip, capital &amp; title</text>
      </svg>
    </div>
  );
};
