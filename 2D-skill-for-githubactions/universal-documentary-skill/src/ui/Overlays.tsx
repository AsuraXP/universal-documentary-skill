import React from 'react';
import { interpolate } from 'remotion';

export const VignetteOverlay: React.FC<{
  tone?: 'bright' | 'mid' | 'dark';
}> = ({ tone = 'mid' }) => {
  const cornerAlpha = tone === 'bright' ? 0.16 : tone === 'mid' ? 0.36 : 0.56;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: `radial-gradient(ellipse 85% 85% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${cornerAlpha}) 100%)`,
      }}
    />
  );
};

export const BlackTextCard: React.FC<{
  text: string;
  localFrame: number;
  typeDurationFrames: number;
  fontFamily?: string;
  color?: string;
}> = ({
  text,
  localFrame,
  typeDurationFrames,
  fontFamily = "'Caveat', cursive",
  color = '#FFFFFF',
}) => {
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, typeDurationFrames)));
  const chars = Math.round(progress * text.length);
  const autoFontSize = text.length > 68 ? 70 : text.length > 44 ? 82 : 96;
  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 120px',
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: autoFontSize,
          fontWeight: 600,
          color,
          textAlign: 'center',
          lineHeight: 1.15,
        }}
      >
        {text.slice(0, chars)}
      </div>
    </div>
  );
};

export const ChapterCard: React.FC<{
  text: string;
  backgroundColor?: string;
  color?: string;
  fontFamily?: string;
}> = ({
  text,
  backgroundColor = '#000000',
  color = '#F4F1EA',
  fontFamily = "'Barlow Condensed', sans-serif",
}) => (
  <div
    style={{
      width: 1920,
      height: 1080,
      backgroundColor,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 120px',
    }}
  >
    <div
      style={{
        fontFamily,
        fontSize: 92,
        fontWeight: 700,
        color,
        letterSpacing: '0.06em',
        textAlign: 'center',
      }}
    >
      {text}
    </div>
  </div>
);

export const PendulumStamp: React.FC<{
  label: string;
  localFrame: number;
  fillColor?: string;
  textColor?: string;
  cordColor?: string;
  x?: number;
}> = ({
  label,
  localFrame,
  fillColor = '#F0C946',
  textColor = '#111111',
  cordColor = '#F4F1EA',
  x = 180,
}) => {
  const dropY = interpolate(localFrame, [0, 8], [-120, 0], { extrapolateRight: 'clamp' });
  const angle = Math.exp(-localFrame * 0.085) * Math.cos(localFrame * 0.38) * 18;
  return (
    <svg
      width={360}
      height={200}
      style={{ position: 'absolute', left: x - 125, top: 0, overflow: 'visible', pointerEvents: 'none' }}
    >
      <g transform={`translate(125, ${dropY}) rotate(${angle}, 0, 0)`}>
        <line x1={0} y1={0} x2={0} y2={62} stroke={cordColor} strokeWidth={3.5} />
        <circle cx={0} cy={66} r={5.5} fill="#111111" />
        <rect x={-110} y={58} width={220} height={64} rx={7} fill={fillColor} stroke="#111111" strokeWidth={4.5} />
        <text
          x={0}
          y={102}
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight={700}
          fontSize={38}
          fill={textColor}
          letterSpacing="0.06em"
        >
          {label}
        </text>
      </g>
    </svg>
  );
};

export const TitleOverlay: React.FC<{
  lines: { text: string; accent?: boolean }[];
  localFrame: number;
  startFrame?: number;
  top?: number;
  accentColor?: string;
  baseColor?: string;
  fontFamily?: string;
}> = ({
  lines,
  localFrame,
  startFrame = 2,
  top = 120,
  accentColor = '#F0C946',
  baseColor = '#F4F1EA',
  fontFamily = "'Permanent Marker', cursive",
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      pointerEvents: 'none',
      paddingTop: top,
    }}
  >
    {lines.map((line, i) => {
      const appearAt = startFrame + i * 7;
      if (localFrame < appearAt) return null;
      const pop = interpolate(localFrame - appearAt, [0, 5], [0, 1], { extrapolateRight: 'clamp' });
      const sc = 0.88 + 0.12 * pop;
      return (
        <div
          key={i}
          style={{
            fontFamily,
            fontSize: i === lines.length - 1 && line.accent ? 128 : 94,
            lineHeight: 1.06,
            color: line.accent ? accentColor : baseColor,
            textTransform: 'uppercase',
            letterSpacing: '0.03em',
            opacity: pop,
            textShadow:
              '0 6px 0 #111111, 4px 0 0 #111111, -4px 0 0 #111111, 0 -4px 0 #111111, 0 14px 36px rgba(0,0,0,0.65)',
            transform: `rotate(${i === 0 ? -1.1 : i === 2 ? 0.9 : 0}deg) scale(${sc})`,
          }}
        >
          {line.text}
        </div>
      );
    })}
  </div>
);
