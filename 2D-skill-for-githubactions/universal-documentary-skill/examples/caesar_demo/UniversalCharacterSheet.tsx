import React from 'react';
import { EMBEDDED_FONT_CSS } from '../fonts';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression, Pose } from '../types';
import { THEMES } from '../themes/themes';
import { CAST } from '../cast';

export const UniversalCharacterSheet: React.FC = () => {
  const theme = THEMES.historical_old_age;
  const mainChar = CAST.caesar;
  const extras = [CAST.centurion, CAST.senator];
  const expressions: Expression[] = ['neutral', 'happy', 'surprised', 'thinking', 'concerned', 'deadpan'];
  const poses: Pose[] = ['idle', 'talking', 'pointing', 'walking'];

  const swatches = [
    theme.accent,
    theme.accentBody,
    theme.secondaryRed,
    theme.slate,
    theme.wood,
    theme.wallDefault,
    theme.paper,
    theme.ink,
  ];

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#EAE4D5', position: 'relative', fontFamily: "'Patrick Hand', sans-serif" }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {Array.from({ length: 32 }).map((_, i) => (
          <line key={`v-${i}`} x1={i * 64} y1={0} x2={i * 64} y2={1080} stroke="#DDD5C2" strokeWidth={2} />
        ))}
        {Array.from({ length: 18 }).map((_, j) => (
          <line key={`h-${j}`} x1={0} y1={j * 64} x2={1920} y2={j * 64} stroke="#DDD5C2" strokeWidth={2} />
        ))}

        {/* Header */}
        <rect x={44} y={30} width={1832} height={74} rx={8} fill="#1E2738" stroke="#111111" strokeWidth={4.5} />
        <text x={80} y={80} fontFamily={theme.titleFont} fontSize={36} fill="#F4F1EA">
          CHARACTER &amp; PROP SHEET — THE NIGHT ROME BROKE
        </text>
        <text x={1840} y={78} textAnchor="end" fontFamily={theme.labelFont} fontWeight={700} fontSize={28} fill={theme.accent}>
          BESPOKE SCENE BUILD | 1920x1080
        </text>

        {/* Main Character 4 views */}
        <rect x={44} y={124} width={960} height={470} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={72} y={164} fontFamily={theme.labelFont} fontWeight={700} fontSize={28} fill="#1E2738">
          {mainChar.name.toUpperCase()} — FOUR VIEWS (FRONT / 3-QUARTER / SIDE / BACK)
        </text>
        <UniversalCharacter profile={mainChar} x={190} y={530} height={360} view="front" facing="right" expression="neutral" pose="idle" frame={10} seedOffset={1} />
        <text x={190} y={572} textAnchor="middle" fontSize={22} fill="#111111">FRONT</text>
        <UniversalCharacter profile={mainChar} x={420} y={530} height={320} view="threeQuarter" facing="right" expression="deadpan" pose="idle" frame={10} seedOffset={2} />
        <text x={420} y={572} textAnchor="middle" fontSize={22} fill="#111111">3/4 VIEW</text>
        <UniversalCharacter profile={mainChar} x={650} y={530} height={320} view="side" facing="right" expression="neutral" pose="idle" frame={10} seedOffset={3} />
        <text x={650} y={572} textAnchor="middle" fontSize={22} fill="#111111">SIDE</text>
        <UniversalCharacter profile={mainChar} x={870} y={530} height={320} view="back" facing="right" expression="neutral" pose="idle" frame={10} seedOffset={4} />
        <text x={870} y={572} textAnchor="middle" fontSize={22} fill="#111111">BACK</text>

        {/* Six Expressions */}
        <rect x={1028} y={124} width={848} height={260} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={1054} y={162} fontFamily={theme.labelFont} fontWeight={700} fontSize={28} fill="#1E2738">
          SIX EXPRESSIONS
        </text>
        {expressions.map((exp, i) => (
          <g key={exp}>
            <UniversalCharacter profile={mainChar} x={1108 + i * 136} y={336} height={165} view="front" facing="right" expression={exp} pose="idle" frame={10} seedOffset={10 + i} />
            <text x={1108 + i * 136} y={366} textAnchor="middle" fontSize={19} fill="#111111">{exp.toUpperCase()}</text>
          </g>
        ))}

        {/* Four Poses + Hand Props + Swatches */}
        <rect x={1028} y={404} width={848} height={280} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={1054} y={442} fontFamily={theme.labelFont} fontWeight={700} fontSize={28} fill="#1E2738">
          POSES, HAND PROPS &amp; PALETTE SWATCHES
        </text>
        {poses.map((p, i) => (
          <g key={p}>
            <UniversalCharacter
              profile={mainChar}
              x={1125 + i * 130}
              y={642}
              height={195}
              view="threeQuarter"
              facing="right"
              expression="neutral"
              pose={p}
              handProp={p === 'walking' ? 'torch' : p === 'talking' ? 'sword' : 'none'}
              frame={14}
              isSpeaking={p === 'talking'}
              loudnessPerFrame={Array(20).fill(0.75)}
              seedOffset={20 + i}
            />
            <text x={1125 + i * 130} y={668} textAnchor="middle" fontSize={18} fill="#111111">{p.toUpperCase()}</text>
          </g>
        ))}
        {swatches.map((hex, idx) => {
          const sx = 1610 + (idx % 2) * 124;
          const sy = 468 + Math.floor(idx / 2) * 52;
          return (
            <g key={idx}>
              <rect x={sx} y={sy} width={36} height={36} rx={6} fill={hex} stroke="#111111" strokeWidth={3} />
              <text x={sx + 44} y={sy + 24} fontSize={16} fill="#111111">{hex}</text>
            </g>
          );
        })}

        {/* Supporting Cast */}
        <rect x={44} y={614} width={960} height={422} rx={10} fill="#F4F1EA" stroke="#111111" strokeWidth={4.5} />
        <text x={72} y={654} fontFamily={theme.labelFont} fontWeight={700} fontSize={28} fill="#1E2738">
          SUPPORTING CAST &amp; HAND-HELD PROPS
        </text>
        <UniversalCharacter profile={extras[0]} x={215} y={965} height={305} view="threeQuarter" facing="right" expression="concerned" pose="holding" handProp="torch" frame={12} seedOffset={31} />
        <text x={215} y={1008} textAnchor="middle" fontSize={22} fill="#111111">CENTURION (TORCH)</text>
        <UniversalCharacter profile={extras[1]} x={500} y={965} height={305} view="threeQuarter" facing="left" expression="panic" pose="pointing" handProp="scroll" frame={12} seedOffset={32} />
        <text x={500} y={1008} textAnchor="middle" fontSize={22} fill="#111111">SENATOR (DECREE)</text>
        <UniversalCharacter profile={CAST.soldier} x={795} y={965} height={305} view="side" facing="right" pose="walking" handProp="spear" silhouette silhouetteColor="#171B24" frame={12} seedOffset={33} />
        <text x={795} y={1008} textAnchor="middle" fontSize={22} fill="#111111">LEGION SILHOUETTE</text>

        {/* Bespoke Scene Breakdown */}
        <rect x={1028} y={704} width={848} height={332} rx={10} fill="#1E2738" stroke="#111111" strokeWidth={4.5} />
        <text x={1060} y={752} fontFamily={theme.titleFont} fontSize={30} fill="#F4F1EA">BESPOKE BEAT DESIGN (ZERO CANNED ROOMS)</text>
        <text x={1060} y={802} fontSize={24} fill="#EAE4D5">• Beat 1: Midnight Rubicon riverbank — flowing water, campfire, Caesar walking</text>
        <text x={1060} y={844} fontSize={24} fill="#EAE4D5">• Beat 2: Typed silence black card — "Cross it armed, and you were a traitor."</text>
        <text x={1060} y={886} fontSize={24} fill="#EAE4D5">• Beat 3: Real Italian Peninsula cartography + Ravenna-to-Rome route advance</text>
        <text x={1060} y={928} fontSize={24} fill="#EAE4D5">• Beat 4: Diagonal split — cracking Senate decree vs. torchlit Legio XIII spears</text>
        <text x={1060} y={970} fontSize={24} fill={theme.accent}>• Beat 5 &amp; 6: Ankle-deep wading splashes -&gt; firelit close-up -&gt; sunrise bridge march</text>
      </svg>
    </div>
  );
};
