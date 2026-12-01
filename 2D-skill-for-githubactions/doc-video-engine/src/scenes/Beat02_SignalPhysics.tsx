import React from 'react';
import { countUp, progressInRange, pulseWave, stagger } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';
import { VignetteOverlay } from '../ui/Overlays';

const INK = '#060A12';

const MILESTONES = [
  { x: 640, au: '10 AU', label: 'SATURN', power: '10⁻¹⁰ W', idx: 0 },
  { x: 1000, au: '85 AU', label: 'TERMINATION SHOCK', power: '10⁻¹⁴ W', idx: 1 },
  { x: 1340, au: '173 AU', label: '1 LIGHT-DAY', power: '10⁻¹⁸ W', idx: 2 },
];

export const Beat02_SignalPhysics: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat2_physics', 93);
  const waveProg = progressInRange(localFrame, 3, Math.round(durationFrames * 0.82));
  const distKm = countUp(localFrame, 6, Math.round(durationFrames * 0.67), 25.9).toFixed(1);
  const bulbGlow = pulseWave(localFrame, 24, 0.65, 1.0);

  // Build crisp dual-layer inverse-square decaying sine wave path across x=350..1550
  const wavePoints: string[] = [];
  const startX = 350;
  const spanW = 1200;
  const endX = startX + spanW * waveProg;
  for (let x = startX; x <= endX; x += 6) {
    const u = (x - startX) / spanW;
    const amp = 152 * Math.pow(1 - u * 0.89, 2.15);
    const y = 510 + Math.sin((x - localFrame * 15) * 0.058) * amp;
    wavePoints.push(`${x === startX ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#0A1220' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="coneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.04" />
          </linearGradient>
          <radialGradient id="bulbAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5C43D" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F5C43D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sub-grid (32px) + Major Blueprint Grid (128px) */}
        <rect x={0} y={0} width={1920} height={1080} fill="#0A1220" />
        {Array.from({ length: 60 }).map((_, i) => (
          <line key={`sv-${i}`} x1={i * 32} y1={0} x2={i * 32} y2={1080} stroke="#132238" strokeWidth={1} />
        ))}
        {Array.from({ length: 34 }).map((_, j) => (
          <line key={`sh-${j}`} x1={0} y1={j * 32} x2={1920} y2={j * 32} stroke="#132238" strokeWidth={1} />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <line key={`mv-${i}`} x1={i * 128} y1={0} x2={i * 128} y2={1080} stroke="#1D3454" strokeWidth={2} />
        ))}
        {Array.from({ length: 9 }).map((_, j) => (
          <line key={`mh-${j}`} x1={0} y1={j * 128} x2={1920} y2={j * 128} stroke="#1D3454" strokeWidth={2} />
        ))}

        {/* Blueprint Corner Framing Brackets */}
        <path d="M 36 86 L 36 36 L 86 36 M 1834 36 L 1884 36 L 1884 86 M 36 994 L 36 1044 L 86 1044 M 1834 1044 L 1884 1044 L 1884 994" fill="none" stroke="#38BDF8" strokeOpacity={0.55} strokeWidth={3.5} />

        {/* Inverse-Square Attenuation Cone */}
        <polygon
          points="350,475 1550,205 1550,815 350,545"
          fill="url(#coneGrad)"
          stroke="#38BDF8"
          strokeOpacity={0.4}
          strokeWidth={2.5}
          strokeDasharray="10 8"
        />
        <line x1={350} y1={510} x2={1550} y2={510} stroke="#38BDF8" strokeOpacity={0.28} strokeWidth={2} strokeDasharray="4 6" />

        {/* Staggered Attenuation Milestones Along Distance Axis */}
        {MILESTONES.map((m) => {
          const vis = stagger(localFrame, m.idx, 12, 16, 12);
          return (
            <g key={m.label} opacity={vis}>
              <line x1={m.x} y1={285} x2={m.x} y2={850} stroke="#38BDF8" strokeOpacity={0.32} strokeWidth={2} strokeDasharray="5 5" />
              <circle cx={m.x} cy={850} r={6} fill="#38BDF8" />
              <text x={m.x} y={886} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={26} fill="#38BDF8">
                {m.au} · {m.label}
              </text>
              <rect x={m.x - 56} y={248} width={112} height={36} rx={5} fill="#0F1C30" stroke="#38BDF8" strokeWidth={2} />
              <text x={m.x} y={273} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={23} fill="#E2E8F0">
                {m.power}
              </text>
            </g>
          );
        })}

        {/* AU Distance Ruler Axis */}
        <line x1={350} y1={850} x2={1550} y2={850} stroke="#475569" strokeWidth={3} />
        <polygon points="1550,842 1568,850 1550,858" fill="#475569" />

        {/* Dual-Pass Glow + Crisp Electromagnetic Wave */}
        {wavePoints.length > 1 && (
          <>
            <path d={wavePoints.join(' ')} fill="none" stroke="#38BDF8" strokeOpacity={0.26} strokeWidth={14} strokeLinecap="round" />
            <path d={wavePoints.join(' ')} fill="none" stroke="#7DD3FC" strokeWidth={4.5} strokeLinecap="round" />
          </>
        )}

        {/* Racing Light-Speed Packet Cursor */}
        {waveProg > 0.04 && (
          <circle cx={endX} cy={510} r={9} fill="#F5C43D" stroke={INK} strokeWidth={3} />
        )}

        {/* Left Transmitter Node: 22-Watt Fridge-Bulb Parabolic Housing */}
        <g transform="translate(220, 510)">
          <circle cx={0} cy={0} r={145} fill="url(#bulbAura)" opacity={bulbGlow} />
          <circle cx={0} cy={0} r={106} fill="#122138" stroke="#F5C43D" strokeWidth={4.5} />
          <path d="M -30 -24 A 36 36 0 1 1 30 -24 C 30 4 17 16 14 32 L -14 32 C -17 16 -30 4 -30 -24 Z" fill="#F5C43D" stroke={INK} strokeWidth={4} />
          {/* Filament Inner Coil */}
          <path d="M -12 -14 L -4 -26 L 4 -14 L 12 -26" fill="none" stroke="#FFFBEB" strokeWidth={3} strokeLinecap="round" />
          <rect x={-13} y={32} width={26} height={18} rx={3} fill="#94A3B8" stroke={INK} strokeWidth={3.5} />
          <text x={0} y={152} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={44} fill="#F5C43D">
            22.4 WATTS
          </text>
          <text x={0} y={190} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={27} fill="#CBD5E1">
            FRIDGE LIGHTBULB
          </text>
        </g>

        {/* Right Receiver Node: Earth Target */}
        <g transform="translate(1690, 510)">
          <circle cx={0} cy={0} r={108} fill="#122138" stroke="#FB7185" strokeWidth={4.5} />
          <circle cx={0} cy={0} r={68} fill="none" stroke="#38BDF8" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 4" />
          {/* Stylized Earth Globe */}
          <circle cx={0} cy={0} r={46} fill="#2563EB" stroke={INK} strokeWidth={4} />
          <path d="M -20 -18 Q 2 -28 24 -10 Q 16 8 4 14 Q -10 22 -24 6 Z" fill="#22C55E" />
          <path d="M 10 14 Q 26 12 30 28 Q 18 38 4 32 Z" fill="#22C55E" />
          {/* Orbiting Moon Dot */}
          <circle cx={-54} cy={-44} r={8} fill="#CBD5E1" stroke={INK} strokeWidth={2.5} />
          <text x={0} y={152} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={42} fill="#FB7185">
            10⁻¹⁸ WATTS
          </text>
          <text x={0} y={190} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={27} fill="#CBD5E1">
            -156 dBm AT EARTH
          </text>
        </g>

        {/* Top Telemetry Distance Counter */}
        <rect x={520} y={64} width={880} height={138} rx={12} fill="#0F1B2E" stroke="#38BDF8" strokeWidth={3.5} />
        <text x={960} y={128} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={60} fill="#F8FAFC" letterSpacing="0.04em">
          DISTANCE: {distKm} BILLION KM
        </text>
        <text x={960} y={176} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={32} fill="#38BDF8">
          INVERSE-SQUARE DROP (1 / r²) — 24 HOURS ONE-WAY LIGHT TIME
        </text>

        {/* Bottom Quantitative Spec Strip */}
        {[
          { x: 350, label: '16.09 BILLION MILES' },
          { x: 960, label: 'LIGHT SPEED: 299,792 KM/S' },
          { x: 1570, label: '20 BILLION× WEAKER THAN A WATCH BATTERY' },
        ].map((item) => (
          <g key={item.label}>
            <rect x={item.x - 245} y={946} width={490} height={52} rx={8} fill="#0E192B" stroke="#1E3A5F" strokeWidth={2.5} />
            <text x={item.x} y={981} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={26} fill="#94A3B8" letterSpacing="0.05em">
              {item.label}
            </text>
          </g>
        ))}
      </svg>
      <VignetteOverlay tone="mid" />
    </div>
  );
};
