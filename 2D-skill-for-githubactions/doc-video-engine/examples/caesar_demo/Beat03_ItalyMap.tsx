import React from 'react';
import { Easing, interpolate } from 'remotion';
import { VignetteOverlay } from '../ui/Overlays';

const INK = '#111111';

export const Beat03_ItalyMap: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  // Camera smoothly tracks down from Northern Italy (Rubicon) toward Rome
  const camT = interpolate(localFrame, [0, 72], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const camScale = interpolate(camT, [0, 1], [1.14, 1.0]);
  const camY = interpolate(camT, [0, 1], [110, -40]);
  const camX = interpolate(camT, [0, 1], [40, -25]);

  const marchProg = interpolate(localFrame, [10, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const borderFlash = localFrame >= 24 ? 0.5 + 0.5 * Math.sin(localFrame * 0.5) : 1;

  // March route coordinates on accurate tilted Italian peninsula (Rav -> Rubicon -> Rimini -> Rome)
  const routeLen = 580;

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#8FB2BF' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
          transformOrigin: '50% 45%',
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Archival Mediterranean Sea + Grid */}
          <rect x={-260} y={-200} width={2440} height={1480} fill="#7CA4B4" />
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={`v-${i}`} x1={i * 140 - 120} y1={-160} x2={i * 140 - 120} y2={1240} stroke="#1B2A36" strokeOpacity={0.14} strokeWidth={2} />
          ))}
          {Array.from({ length: 12 }).map((_, j) => (
            <line key={`h-${j}`} x1={-160} y1={j * 120 - 120} x2={2080} y2={j * 120 - 120} stroke="#1B2A36" strokeOpacity={0.14} strokeWidth={2} />
          ))}

          {/* Surrounding European Coast & Balkans (subtle background land) */}
          <path d="M 1180 -60 L 1850 -60 L 1950 560 Q 1710 490 1560 360 Q 1360 180 1180 -60 Z" fill="#C9BC9E" stroke={INK} strokeWidth={3.5} />
          <path d="M -180 -80 L 420 -80 L 340 240 L -180 340 Z" fill="#C9BC9E" stroke={INK} strokeWidth={3.5} />

          {/* Corsica & Sardinia */}
          <path d="M 520 490 Q 550 430 575 495 L 555 570 L 520 555 Z" fill="#DFD1B2" stroke={INK} strokeWidth={3.5} />
          <path d="M 500 610 Q 555 595 570 665 L 545 775 L 495 755 Z" fill="#DFD1B2" stroke={INK} strokeWidth={3.5} />

          {/* ACTUAL ITALIAN PENINSULA SILHOUETTE */}
          {/* Cisalpine Gaul (North of Rubicon) */}
          <path
            d="M 410 -40 L 1160 -40 Q 1120 140 1005 260 L 720 275 Q 520 265 445 350 L 370 280 Q 340 100 410 -40 Z"
            fill="#C79F5B"
            stroke={INK}
            strokeWidth={4.5}
          />
          {/* Italy Proper (South of Rubicon down to Calabria & Puglia) */}
          <path
            d="M 720 275 L 1005 260 Q 1085 360 1175 480 Q 1275 615 1445 735 L 1545 815 L 1500 845 L 1385 780 L 1345 895 L 1285 985 L 1220 960 L 1245 845 Q 1110 735 980 615 Q 845 495 755 390 L 720 275 Z"
            fill="#E8C67D"
            stroke={INK}
            strokeWidth={4.5}
          />
          {/* Sicily */}
          <path d="M 1080 965 L 1220 980 L 1175 1065 L 1060 1020 Z" fill="#E8C67D" stroke={INK} strokeWidth={4} />

          {/* Apennine mountain ridge chevrons */}
          {[
            [860, 320], [925, 385], [990, 455], [1055, 525], [1120, 600],
          ].map(([mx, my], i) => (
            <polyline key={i} points={`${mx - 18},${my + 12} ${mx},${my - 12} ${mx + 18},${my + 12}`} fill="none" stroke="#8C6D43" strokeWidth={3.5} strokeLinecap="round" />
          ))}

          {/* THE RUBICON BORDER LINE (flashing crimson frontier) */}
          <path
            d="M 710 278 Q 860 272 1008 262"
            fill="none"
            stroke="#C9332B"
            strokeWidth={9}
            strokeDasharray="16 10"
            opacity={borderFlash}
          />
          <text x={1095} y={248} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={32} fill="#C9332B" stroke="#F4F1EA" strokeWidth={5} paintOrder="stroke">
            RUBICON BORDER
          </text>

          {/* Animated Legion Advance Line: Ravenna -> Rimini -> Rome */}
          <path
            d="M 885 185 L 925 270 Q 985 415 995 590"
            fill="none"
            stroke="#9B1D1D"
            strokeWidth={11}
            strokeLinecap="round"
            strokeDasharray={routeLen}
            strokeDashoffset={routeLen * (1 - marchProg)}
          />
          <path
            d="M 885 185 L 925 270 Q 985 415 995 590"
            fill="none"
            stroke="#FFF4D8"
            strokeWidth={4}
            strokeDasharray="14 10"
            strokeDashoffset={routeLen * (1 - marchProg)}
          />

          {/* City Markers */}
          <g transform="translate(885, 185)">
            <circle r={11} fill="#9B1D1D" stroke={INK} strokeWidth={3.5} />
            <text x={-20} y={-14} textAnchor="end" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={30} fill={INK} stroke="#F4F1EA" strokeWidth={5} paintOrder="stroke">
              RAVENNA (LEGIO XIII)
            </text>
          </g>
          <g transform="translate(995, 595)">
            <circle r={16} fill="#E8A838" stroke={INK} strokeWidth={4} />
            <circle r={6} fill="#9B1D1D" />
            <text x={-26} y={14} textAnchor="end" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={44} fill={INK} stroke="#FFFFFF" strokeWidth={6} paintOrder="stroke">
              ROME
            </text>
          </g>

          {/* Compass Rose */}
          <g transform="translate(1660, 860)">
            <circle r={62} fill="#EFE4CE" fillOpacity={0.85} stroke={INK} strokeWidth={3.5} />
            <polygon points="0,-50 12,0 0,50 -12,0" fill="#8F2D27" stroke={INK} strokeWidth={2.5} />
            <polygon points="-50,0 0,-12 50,0 0,12" fill="#C9A86A" stroke={INK} strokeWidth={2.5} />
            <text x={0} y={-68} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={26} fill={INK}>N</text>
          </g>
        </svg>
      </div>

      {/* Cartographic Map Header */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 52,
          backgroundColor: '#231D17',
          borderLeft: '9px solid #C9332B',
          padding: '12px 26px',
          fontFamily: "'Barlow Condensed', sans-serif",
          fontWeight: 700,
          fontSize: 38,
          color: '#F4F1EA',
          letterSpacing: '0.07em',
        }}
      >
        ITALIAN PENINSULA — JANUARY 10, 49 BC
      </div>
      <VignetteOverlay tone="mid" />
    </div>
  );
};
