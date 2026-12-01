import React from 'react';

const INK = '#111111';

export const HeroChip: React.FC<{
  x: number;
  y: number;
  scale?: number;
  haloOpacity?: number;
  ringProgress?: number; // 0..1 expanding switch-on ring
  label?: string;
}> = ({
  x,
  y,
  scale = 1,
  haloOpacity = 0.56,
  ringProgress = 0,
  label = 'NV1',
}) => {
  const haloR = 155; // ~8% of 1920px frame width!
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id="heroHaloGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8FD23F" stopOpacity={haloOpacity} />
          <stop offset="45%" stopColor="#8FD23F" stopOpacity={haloOpacity * 0.45} />
          <stop offset="100%" stopColor="#8FD23F" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Luminous radial halo (~8% frame width at 50-60% opacity) */}
      <circle cx={0} cy={0} r={haloR} fill="url(#heroHaloGrad)" />

      {/* Switch-on expanding thin ring if active */}
      {ringProgress > 0 && ringProgress < 1 && (
        <circle
          cx={0}
          cy={0}
          r={54 + ringProgress * 46}
          fill="none"
          stroke="#8FD23F"
          strokeWidth={4 * (1 - ringProgress)}
          opacity={1 - ringProgress}
        />
      )}

      {/* Gold/green IC pins */}
      {[-34, -17, 0, 17, 34].map((offset) => (
        <g key={offset}>
          <rect x={offset - 4} y={-58} width={8} height={14} rx={2} fill="#D8C27A" stroke={INK} strokeWidth={3.5} />
          <rect x={offset - 4} y={44} width={8} height={14} rx={2} fill="#D8C27A" stroke={INK} strokeWidth={3.5} />
          <rect x={-58} y={offset - 4} width={14} height={8} rx={2} fill="#D8C27A" stroke={INK} strokeWidth={3.5} />
          <rect x={44} y={offset - 4} width={14} height={8} rx={2} fill="#D8C27A" stroke={INK} strokeWidth={3.5} />
        </g>
      ))}

      {/* PCB substrate */}
      <rect x={-46} y={-46} width={92} height={92} rx={10} fill="#253528" stroke={INK} strokeWidth={4.5} />
      {/* Inner luminous accent silicon die */}
      <rect x={-30} y={-30} width={60} height={60} rx={6} fill="#64A14B" stroke={INK} strokeWidth={4} />
      <rect x={-20} y={-20} width={40} height={40} rx={4} fill="#8FD23F" stroke={INK} strokeWidth={3} />
      {/* Die trace highlights */}
      <path d="M -26 -10 L -14 -10 M 14 10 L 26 10" stroke="#C8F08A" strokeWidth={2.5} strokeLinecap="round" />
      <text
        x={0}
        y={6}
        textAnchor="middle"
        fontFamily="'Permanent Marker', sans-serif"
        fontSize={16}
        fill="#111111"
      >
        {label}
      </text>
    </g>
  );
};

export const CashStack: React.FC<{
  x: number;
  y: number;
  amount?: string;
  founderLabel?: string;
  tilt?: number;
}> = ({ x, y, amount = '$200', founderLabel = 'FOUNDER', tilt = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${tilt})`}>
    {/* Stack thickness */}
    <rect x={-110} y={-42} width={220} height={110} rx={10} fill="#467336" stroke={INK} strokeWidth={4.5} />
    <rect x={-110} y={-54} width={220} height={106} rx={10} fill="#64A14B" stroke={INK} strokeWidth={4.5} />
    {/* Top crisp bill */}
    <rect x={-110} y={-66} width={220} height={104} rx={10} fill="#8FD23F" stroke={INK} strokeWidth={4.5} />
    <rect x={-96} y={-54} width={192} height={80} rx={6} fill="none" stroke="#365A28" strokeWidth={3} strokeDasharray="8 4" />
    {/* Currency band */}
    <rect x={-36} y={-66} width={72} height={104} fill="#F4F1EA" stroke={INK} strokeWidth={3.5} />
    <text
      x={0}
      y={-12}
      textAnchor="middle"
      fontFamily="'Barlow Condensed', sans-serif"
      fontWeight={700}
      fontSize={38}
      fill="#111111"
    >
      {amount}
    </text>
    <text
      x={0}
      y={20}
      textAnchor="middle"
      fontFamily="'Patrick Hand', sans-serif"
      fontSize={20}
      fill="#4A6B6E"
    >
      {founderLabel}
    </text>
  </g>
);

export const WallClock: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 52 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <circle cx={0} cy={0} r={r} fill="#2C3E50" stroke={INK} strokeWidth={4.5} />
    <circle cx={0} cy={0} r={r - 10} fill="#F4F1EA" stroke={INK} strokeWidth={3.5} />
    {[0, 90, 180, 270].map((deg) => (
      <line
        key={deg}
        x1={0}
        y1={-(r - 14)}
        x2={0}
        y2={-(r - 22)}
        stroke={INK}
        strokeWidth={3.5}
        transform={`rotate(${deg})`}
      />
    ))}
    <line x1={0} y1={0} x2={-16} y2={-18} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    <line x1={0} y1={0} x2={22} y2={-8} stroke="#C33631" strokeWidth={3.5} strokeLinecap="round" />
    <circle cx={0} cy={0} r={4.5} fill={INK} />
  </g>
);

export const PendantLamp: React.FC<{ x: number; y: number; shadeColor?: string }> = ({
  x,
  y,
  shadeColor = '#C33631',
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Cord */}
    <line x1={0} y1={-320} x2={0} y2={-24} stroke={INK} strokeWidth={5} />
    {/* Soft drawn light disc behind lamp (20-25% frame width feel) */}
    <defs>
      <radialGradient id="lampDiscGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFE8B0" stopOpacity={0.38} />
        <stop offset="60%" stopColor="#FFE09A" stopOpacity={0.14} />
        <stop offset="100%" stopColor="#FFE09A" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={0} cy={35} r={220} fill="url(#lampDiscGrad)" />
    {/* Lamp shade */}
    <path
      d="M -22 -24 L 22 -24 L 68 22 L -68 22 Z"
      fill={shadeColor}
      stroke={INK}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    {/* Warm bulb glow */}
    <ellipse cx={0} cy={22} rx={24} ry={10} fill="#FFF2C2" stroke={INK} strokeWidth={3} />
  </g>
);

export const CoffeeMug: React.FC<{ x: number; y: number; color?: string }> = ({
  x,
  y,
  color = '#F4F1EA',
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <path d="M 16 -24 C 30 -24 30 -4 16 -4" fill="none" stroke={INK} strokeWidth={4.5} />
    <rect x={-18} y={-32} width={34} height={34} rx={4} fill={color} stroke={INK} strokeWidth={4.5} />
    <ellipse cx={-1} cy={-32} rx={17} ry={5} fill="#5C3A21" stroke={INK} strokeWidth={3.5} />
  </g>
);

export const WallCalendar: React.FC<{ x: number; y: number; month?: string; day?: string }> = ({
  x,
  y,
  month = 'MAY 1993',
  day = '30 DAYS',
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-62} y={-72} width={124} height={144} rx={6} fill="#F4F1EA" stroke={INK} strokeWidth={4.5} />
    <rect x={-62} y={-72} width={124} height={36} rx={6} fill="#C33631" stroke={INK} strokeWidth={4.5} />
    <text x={0} y={-48} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={22} fill="#F4F1EA">
      {month}
    </text>
    <text x={0} y={24} textAnchor="middle" fontFamily="'Permanent Marker', sans-serif" fontSize={26} fill="#111111">
      {day}
    </text>
    <line x1={-40} y1={46} x2={40} y2={46} stroke="#C33631" strokeWidth={3.5} />
  </g>
);

export const Whiteboard: React.FC<{ x: number; y: number; text?: string }> = ({
  x,
  y,
  text = 'NO PLAN B',
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-165} y={-95} width={330} height={190} rx={8} fill="#EBE7DC" stroke="#6E4726" strokeWidth={9} />
    <rect x={-165} y={-95} width={330} height={190} rx={8} fill="none" stroke={INK} strokeWidth={4.5} />
    <text x={0} y={-10} textAnchor="middle" fontFamily="'Permanent Marker', sans-serif" fontSize={44} fill="#1E2B38">
      {text}
    </text>
    {/* Hand-drawn underline & arrow */}
    <path d="M -108 10 Q 0 18 108 8" fill="none" stroke="#C33631" strokeWidth={5} strokeLinecap="round" />
    <rect x={-65} y={40} width={130} height={24} rx={4} fill="#8FD23F" stroke={INK} strokeWidth={3.5} />
    <text x={0} y={58} textAnchor="middle" fontFamily="'Patrick Hand', sans-serif" fontSize={19} fill="#111111">
      CASH: $600
    </text>
  </g>
);

export const VelvetPlinth: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Plinth pedestal */}
    <rect x={-90} y={0} width={180} height={260} rx={4} fill="#36424D" stroke={INK} strokeWidth={4.5} />
    <rect x={-102} y={-18} width={204} height={24} rx={4} fill="#4D5B69" stroke={INK} strokeWidth={4.5} />
    <rect x={-72} y={24} width={144} height={200} fill="none" stroke="#263038" strokeWidth={3.5} />
    {/* Brass plaque */}
    <rect x={-52} y={64} width={104} height={32} rx={4} fill="#D8BA68" stroke={INK} strokeWidth={3.5} />
    <text x={0} y={86} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={20} fill="#111111">
      APRIL 1993
    </text>
    {/* Velvet rope posts */}
    <line x1={-190} y1={-10} x2={-190} y2={250} stroke="#D8BA68" strokeWidth={10} strokeLinecap="round" />
    <line x1={190} y1={-10} x2={190} y2={250} stroke="#D8BA68" strokeWidth={10} strokeLinecap="round" />
    <circle cx={-190} cy={-16} r={14} fill="#D8BA68" stroke={INK} strokeWidth={4} />
    <circle cx={190} cy={-16} r={14} fill="#D8BA68" stroke={INK} strokeWidth={4} />
    <path d="M -182 14 Q 0 72 182 14" fill="none" stroke="#C33631" strokeWidth={12} strokeLinecap="round" />
    <path d="M -182 14 Q 0 72 182 14" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" opacity={0.35} />
  </g>
);
