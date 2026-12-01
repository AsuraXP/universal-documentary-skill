import React from 'react';
import { Easing, interpolate } from 'remotion';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { VignetteOverlay } from '../ui/Overlays';
import { CAST } from '../cast';

const INK = '#111111';

export const Beat04_SenateSplit: React.FC<{
  localFrame: number;
  globalFrame: number;
}> = ({ localFrame, globalFrame }) => {
  // Left panel: Roman Senate decree cracking apart
  // Right panel: Torchlit Legio XIII raising spears!
  const crackProg = interpolate(localFrame, [16, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const spearLift = interpolate(localFrame, [28, 44], [0, -52], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });
  const badgeScale = interpolate(localFrame, [32, 42], [1.4, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const badgeOp = interpolate(localFrame, [32, 37], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', backgroundColor: '#111111', overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <clipPath id="leftHalf">
            <polygon points="0,0 1020,0 880,1080 0,1080" />
          </clipPath>
          <clipPath id="rightHalf">
            <polygon points="1020,0 1920,0 1920,1080 880,1080" />
          </clipPath>
        </defs>

        {/* LEFT HALF: COLD MARBLE ROMAN SENATE */}
        <g clipPath="url(#leftHalf)">
          <rect x={0} y={0} width={1050} height={1080} fill="#CBD2D9" />
          {/* Tall Marble Senate Columns */}
          {[80, 310, 560, 810].map((cx, i) => (
            <g key={i}>
              <rect x={cx} y={0} width={86} height={1080} fill="#B3BCC6" stroke={INK} strokeWidth={4} />
              <line x1={cx + 26} y1={0} x2={cx + 26} y2={1080} stroke="#929DA9" strokeWidth={3} />
              <line x1={cx + 58} y1={0} x2={cx + 58} y2={1080} stroke="#929DA9" strokeWidth={3} />
            </g>
          ))}
          <rect x={0} y={760} width={1050} height={320} fill="#89929C" stroke={INK} strokeWidth={4.5} />

          {/* Alarmed Senators */}
          <UniversalCharacter profile={CAST.senator} x={240} y={840} height={470} view="threeQuarter" facing="right" expression="concerned" pose="shrugging" frame={globalFrame} seedOffset={31} />
          <UniversalCharacter profile={CAST.senator} x={640} y={840} height={470} view="threeQuarter" facing="left" expression="panic" pose="pointing" handProp="scroll" frame={globalFrame} seedOffset={32} />

          {/* Cracking Decree Banner */}
          <g transform={`translate(${440 - crackProg * 28}, ${270 - crackProg * 14}) rotate(${-crackProg * 8})`}>
            <polygon points="-240,-90 10,-90 -15,90 -240,90" fill="#F4ECDA" stroke={INK} strokeWidth={4.5} />
            <text x={-115} y={-10} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={44} fill="#8F2D27">
              DISBAND
            </text>
            <text x={-115} y={40} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={30} fill={INK}>
              SENATE ORDER
            </text>
          </g>
          <g transform={`translate(${440 + crackProg * 28}, ${270 + crackProg * 16}) rotate(${crackProg * 9})`}>
            <polygon points="10,-90 240,-90 240,90 -15,90" fill="#F4ECDA" stroke={INK} strokeWidth={4.5} />
            <text x={125} y={-10} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={44} fill="#8F2D27">
              YOUR ARMY
            </text>
            <text x={125} y={40} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={30} fill={INK}>
              AT ONCE
            </text>
          </g>

          <rect x={44} y={46} width={330} height={60} rx={6} fill="#253242" stroke={INK} strokeWidth={4} />
          <text x={209} y={88} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={36} fill="#F4F1EA" letterSpacing="0.06em">
            ROME — THE SENATE
          </text>
        </g>

        {/* RIGHT HALF: TORCHLIT LEGIO XIII */}
        <g clipPath="url(#rightHalf)">
          <rect x={860} y={0} width={1060} height={1080} fill="#2A1714" />
          {/* Warm amber fire glow from below */}
          <ellipse cx={1460} cy={900} rx={520} ry={340} fill="#D95F24" opacity={0.32} />

          {/* Raising Eagle Standard & Legion Spears */}
          <g transform={`translate(0, ${spearLift})`}>
            {[1080, 1185, 1295, 1410, 1525, 1640, 1755].map((sx, idx) => (
              <g key={idx}>
                <rect x={sx - 4} y={240 + (idx % 2) * 30} width={8} height={580} fill="#141010" />
                <polygon points={`${sx - 10},242 ${sx},204 ${sx + 10},242`} fill="#CBD5E1" stroke={INK} strokeWidth={3} />
              </g>
            ))}
            {/* Roman Golden Eagle Standard */}
            <g transform="translate(1410, 290)">
              <rect x={-6} y={0} width={12} height={620} fill="#E8A838" stroke={INK} strokeWidth={4} />
              <rect x={-78} y={62} width={156} height={88} rx={6} fill="#8F2D27" stroke={INK} strokeWidth={4.5} />
              <text x={0} y={120} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={50} fill="#E8A838">
                LEGIO XIII
              </text>
              <polygon points="-44,12 0,-34 44,12 24,20 -24,20" fill="#E8A838" stroke={INK} strokeWidth={3.5} />
            </g>
          </g>

          {/* Silhouetted Legionaries Standing Shoulder-to-Shoulder */}
          {[1090, 1245, 1410, 1575, 1740].map((lx, idx) => (
            <UniversalCharacter
              key={idx}
              profile={CAST.soldier}
              x={lx}
              y={1035}
              height={375}
              view="threeQuarter"
              facing="left"
              pose="idle"
              silhouette
              silhouetteColor="#140D0C"
              frame={globalFrame}
              seedOffset={40 + idx}
            />
          ))}

          {/* Bold Stamp Badge cleanly above helmets */}
          <g transform={`translate(1425, 560) scale(${badgeScale})`} opacity={badgeOp}>
            <rect x={-215} y={-50} width={430} height={100} rx={10} fill="#E8A838" stroke={INK} strokeWidth={5} />
            <text x={0} y={18} textAnchor="middle" fontFamily="'Permanent Marker', cursive" fontSize={52} fill={INK}>
              NO RETREAT
            </text>
          </g>

          <rect x={1440} y={46} width={436} height={60} rx={6} fill="#8F2D27" stroke={INK} strokeWidth={4} />
          <text x={1658} y={88} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={36} fill="#F4F1EA" letterSpacing="0.06em">
            GAUL — 13TH LEGION
          </text>
        </g>

        {/* Bold Diagonal Split Divider */}
        <line x1={1020} y1={-10} x2={880} y2={1090} stroke="#111111" strokeWidth={14} />
        <line x1={1020} y1={-10} x2={880} y2={1090} stroke="#E8A838" strokeWidth={4} />
      </svg>
      <VignetteOverlay tone="mid" />
    </div>
  );
};
