import React from 'react';
import { progressInRange, springPop } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';
import { VignetteOverlay } from '../ui/Overlays';

const INK = '#070C14';

const STATIONS = [
  { name: 'GOLDSTONE', code: 'DSS-14 · USA', x: 255, y: 405, start: 4 },
  { name: 'MADRID', code: 'DSS-63 · SPAIN', x: 605, y: 375, start: 22 },
  { name: 'CANBERRA', code: 'DSS-43 · AUS', x: 1055, y: 690, start: 40 },
];

export const Beat03_DSNWorldMap: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat3_dsn_map', 80);
  const snrProg = progressInRange(localFrame, 16, Math.round(durationFrames * 0.82));

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', backgroundColor: '#0C1524' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* LEFT 68%: DEEP SPACE NETWORK WORLD TELEMETRY MAP */}
        <rect x={0} y={0} width={1310} height={1080} fill="#0F1C30" />

        {/* Graticule Grid (Lat/Long Lines) */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`mv-${i}`} x1={i * 115} y1={130} x2={i * 115} y2={980} stroke="#1B3252" strokeWidth={1.6} />
        ))}
        {Array.from({ length: 8 }).map((_, j) => (
          <line key={`mh-${j}`} x1={30} y1={180 + j * 105} x2={1280} y2={180 + j * 105} stroke="#1B3252" strokeWidth={1.6} />
        ))}
        {/* Equator Emphasis */}
        <line x1={30} y1={560} x2={1280} y2={560} stroke="#38BDF8" strokeOpacity={0.22} strokeWidth={2} strokeDasharray="8 6" />

        {/* Subtle Solar Terminator Night Shading Curve */}
        <path d="M 480 130 Q 610 550 510 980 L 1310 980 L 1310 130 Z" fill="#070E19" fillOpacity={0.28} />

        {/* Detailed Multi-Point Stylized Vector World Continents */}
        {/* North America */}
        <path
          d="M 85 245 L 175 215 L 315 210 L 395 255 L 430 305 L 365 345 L 385 385 L 325 450 L 295 495 L 320 535 L 285 545 L 235 495 L 200 420 L 160 350 L 95 285 Z"
          fill="#243E5C"
          stroke="#38BDF8"
          strokeOpacity={0.5}
          strokeWidth={2.5}
        />
        {/* Greenland */}
        <path d="M 405 165 L 495 160 L 515 225 L 445 245 Z" fill="#243E5C" stroke="#38BDF8" strokeOpacity={0.5} strokeWidth={2.5} />
        {/* South America */}
        <path
          d="M 310 555 L 375 550 L 445 605 L 460 665 L 410 765 L 355 865 L 315 860 L 310 735 L 285 625 Z"
          fill="#243E5C"
          stroke="#38BDF8"
          strokeOpacity={0.5}
          strokeWidth={2.5}
        />
        {/* Europe + UK + Scandinavia */}
        <path
          d="M 565 250 L 665 225 L 725 255 L 710 315 L 675 360 L 635 390 L 585 395 L 555 345 Z"
          fill="#243E5C"
          stroke="#38BDF8"
          strokeOpacity={0.5}
          strokeWidth={2.5}
        />
        <path d="M 550 300 L 568 295 L 570 330 L 548 328 Z" fill="#243E5C" stroke="#38BDF8" strokeOpacity={0.5} strokeWidth={2} />
        {/* Africa + Madagascar */}
        <path
          d="M 545 420 L 645 415 L 725 455 L 765 520 L 725 605 L 690 735 L 635 765 L 595 665 L 565 565 L 520 495 Z"
          fill="#243E5C"
          stroke="#38BDF8"
          strokeOpacity={0.5}
          strokeWidth={2.5}
        />
        <path d="M 748 680 L 765 675 L 760 725 L 742 715 Z" fill="#243E5C" stroke="#38BDF8" strokeOpacity={0.5} strokeWidth={2} />
        {/* Asia + India + SE Asia + Japan */}
        <path
          d="M 715 245 L 920 220 L 1145 245 L 1185 305 L 1115 365 L 1065 440 L 1005 510 L 965 555 L 920 510 L 875 560 L 835 490 L 775 455 L 715 410 Z"
          fill="#243E5C"
          stroke="#38BDF8"
          strokeOpacity={0.5}
          strokeWidth={2.5}
        />
        <path d="M 1110 380 L 1135 365 L 1120 420 L 1098 410 Z" fill="#243E5C" stroke="#38BDF8" strokeOpacity={0.5} strokeWidth={2} />
        {/* Australia */}
        <path
          d="M 960 645 L 1060 630 L 1125 675 L 1115 745 L 1045 765 L 965 730 Z"
          fill="#243E5C"
          stroke="#38BDF8"
          strokeOpacity={0.5}
          strokeWidth={2.5}
        />

        {/* 120-Degree Longitudinal Dish Coverage Cones & Relay Arcs */}
        {STATIONS.map((s) => {
          const active = localFrame >= s.start;
          if (!active) return null;
          const coneGrow = progressInRange(localFrame, s.start, s.start + 14);
          return (
            <polygon
              key={`cone-${s.name}`}
              points={`${s.x},${s.y} ${s.x - 140 * coneGrow},${s.y - 165 * coneGrow} ${s.x + 140 * coneGrow},${s.y - 165 * coneGrow}`}
              fill="#38BDF8"
              fillOpacity={0.14}
              stroke="#38BDF8"
              strokeOpacity={0.3}
              strokeWidth={1.5}
            />
          );
        })}
        <path d="M 255 405 Q 430 275 605 375" fill="none" stroke="#38BDF8" strokeWidth={3} strokeDasharray="8 6" opacity={0.6} />
        <path d="M 605 375 Q 845 450 1055 690" fill="none" stroke="#38BDF8" strokeWidth={3} strokeDasharray="8 6" opacity={0.6} />

        {/* 70m Dish Stations */}
        {STATIONS.map((s) => {
          const pop = springPop(localFrame, s.start, 10, 1.4);
          const pingR = 22 + ((Math.max(0, localFrame - s.start) * 2.8) % 52);
          const active = localFrame >= s.start;
          return (
            <g key={s.name} transform={`translate(${s.x}, ${s.y})`}>
              {active && (
                <circle r={pingR} fill="none" stroke="#38BDF8" strokeOpacity={Math.max(0, 1 - (pingR - 22) / 52)} strokeWidth={3} />
              )}
              <g transform={`scale(${pop})`}>
                <circle r={15} fill="#F5C43D" stroke={INK} strokeWidth={4} />
                <rect x={-96} y={24} width={192} height={56} rx={6} fill="#08101C" stroke="#38BDF8" strokeWidth={2.5} />
                <text x={0} y={48} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={24} fill="#F8FAFC">
                  {s.name} (70M)
                </text>
                <text x={0} y={70} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={18} fill="#38BDF8">
                  {s.code}
                </text>
              </g>
            </g>
          );
        })}

        {/* Header */}
        <rect x={44} y={42} width={760} height={68} rx={8} fill="#08101C" stroke="#38BDF8" strokeWidth={3.5} />
        <text x={72} y={89} textAnchor="start" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={36} fill="#F8FAFC" letterSpacing="0.06em">
          NASA DEEP SPACE NETWORK — 120° GLOBAL COVERAGE
        </text>

        {/* Bottom Map Caption Strip */}
        <rect x={44} y={960} width={1210} height={64} rx={8} fill="#08101C" stroke="#1E3A5F" strokeWidth={2.5} />
        <text x={650} y={1002} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={28} fill="#94A3B8" letterSpacing="0.05em">
          3 COMPLEXES SPACED 120° APART ENSURE CONTINUOUS 24/7 CONTACT AS EARTH ROTATES
        </text>

        {/* RIGHT 32%: LIVE FFT CARRIER SPECTRUM + WATERFALL SPECTROGRAM */}
        <rect x={1310} y={0} width={610} height={1080} fill="#08101C" stroke="#1E3A5F" strokeWidth={5} />
        <text x={1615} y={86} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={40} fill="#38BDF8">
          CARRIER SPECTRUM LOCK
        </text>
        <text x={1615} y={120} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={24} fill="#94A3B8">
          X-BAND 8,415.0 MHz · SNR +{ (snrProg * 6.4).toFixed(1) } dB
        </text>

        {/* dB Grid Axis */}
        {[-140, -155, -170].map((db, idx) => {
          const y = 215 + idx * 115;
          return (
            <g key={db}>
              <line x1={1375} y1={y} x2={1875} y2={y} stroke="#1B2E4B" strokeWidth={1.5} />
              <text x={1370} y={y + 6} textAnchor="end" fontFamily="'Barlow Condensed', sans-serif" fontSize={18} fill="#64748B">
                {db}
              </text>
            </g>
          );
        })}

        {/* Spectrum Bars */}
        {Array.from({ length: 19 }).map((_, idx) => {
          const isCarrier = idx === 9;
          const noiseH = 34 + ((idx * 37 + localFrame * 13) % 52);
          const h = isCarrier ? 75 + snrProg * 335 : noiseH;
          const bx = 1384 + idx * 26;
          const by = 540 - h;
          return (
            <rect
              key={idx}
              x={bx}
              y={by}
              width={18}
              height={h}
              rx={3}
              fill={isCarrier ? '#22C55E' : '#334155'}
              stroke={INK}
              strokeWidth={1.5}
            />
          );
        })}

        {/* Noise Floor Dashed Line */}
        <line x1={1375} y1={438} x2={1875} y2={438} stroke="#FB7185" strokeWidth={3} strokeDasharray="8 6" />
        <text x={1872} y={425} textAnchor="end" fontFamily="'Patrick Hand', sans-serif" fontSize={21} fill="#FB7185">
          COSMIC NOISE FLOOR
        </text>

        {/* Scrolling RF Waterfall Spectrogram History */}
        <text x={1615} y={592} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill="#64748B" letterSpacing="0.06em">
          WATERFALL SPECTROGRAM HISTORY
        </text>
        {Array.from({ length: 6 }).map((_, row) => {
          const rowActive = snrProg > row * 0.14;
          return Array.from({ length: 19 }).map((__, col) => {
            const isC = col === 9;
            const noiseAlpha = 0.12 + (((row * 17 + col * 31 + localFrame * 3) % 10) / 35);
            return (
              <rect
                key={`wf-${row}-${col}`}
                x={1384 + col * 26}
                y={608 + row * 28}
                width={18}
                height={20}
                rx={2}
                fill={isC && rowActive ? '#22C55E' : '#38BDF8'}
                fillOpacity={isC && rowActive ? 0.92 - row * 0.08 : noiseAlpha}
              />
            );
          });
        })}

        {/* Dish Size Metric Card */}
        <rect x={1365} y={825} width={500} height={175} rx={10} fill="#0F1C30" stroke="#F5C43D" strokeWidth={3.5} />
        <text x={1615} y={895} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={58} fill="#F5C43D">
          70-METER APERTURE
        </text>
        <text x={1615} y={942} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={28} fill="#E2E8F0">
          4.2 K CRYOGENIC MASER RECEIVER
        </text>
        <text x={1615} y={978} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill="#38BDF8" letterSpacing="0.06em">
          COLLECTING AREA: 3,848 M²
        </text>
      </svg>
      <VignetteOverlay tone="mid" />
    </div>
  );
};
