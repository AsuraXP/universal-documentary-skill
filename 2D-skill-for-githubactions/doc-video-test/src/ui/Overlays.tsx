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
}> = ({ text, localFrame, typeDurationFrames }) => {
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, typeDurationFrames)));
  const chars = Math.round(progress * text.length);
  const shown = text.slice(0, chars);

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <div
        style={{
          fontFamily: "'Caveat', cursive",
          fontSize: 98, // ~9% of 1080 frame height
          fontWeight: 600,
          color: '#FFFFFF',
          whiteSpace: 'nowrap',
          letterSpacing: '0.01em',
          textAlign: 'center',
        }}
      >
        {shown}
      </div>
    </div>
  );
};

export const PendulumStamp: React.FC<{
  label: string;
  localFrame: number;
}> = ({ label, localFrame }) => {
  const dropY = interpolate(localFrame, [0, 8], [-120, 0], {
    extrapolateRight: 'clamp',
  });
  const angle =
    Math.exp(-localFrame * 0.085) * Math.cos(localFrame * 0.38) * 18;

  return (
    <svg
      width={300}
      height={200}
      style={{
        position: 'absolute',
        left: 56,
        top: 0,
        overflow: 'visible',
        pointerEvents: 'none',
      }}
    >
      <g transform={`translate(125, ${dropY}) rotate(${angle}, 0, 0)`}>
        <line x1={0} y1={0} x2={0} y2={62} stroke="#F4F1EA" strokeWidth={3.5} />
        <circle cx={0} cy={66} r={5.5} fill="#111111" />
        <rect
          x={-105}
          y={58}
          width={210}
          height={64}
          rx={7}
          fill="#F0C946"
          stroke="#111111"
          strokeWidth={4.5}
        />
        <text
          x={0}
          y={102}
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight={700}
          fontSize={38}
          fill="#111111"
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
}> = ({ lines, localFrame }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        pointerEvents: 'none',
        paddingTop: 105,
      }}
    >
      {lines.map((line, i) => {
        const appearAt = 2 + i * 7; // ~0.23-0.25s apart!
        const visible = localFrame >= appearAt;
        if (!visible) return null;
        return (
          <div
            key={i}
            style={{
              fontFamily: "'Permanent Marker', sans-serif",
              fontSize: i === 2 ? 136 : 96,
              lineHeight: 1.04,
              color: line.accent ? '#8FD23F' : '#F4F1EA',
              textTransform: 'uppercase',
              letterSpacing: '0.03em',
              textShadow:
                '0 6px 0 #111111, 4px 0 0 #111111, -4px 0 0 #111111, 0 -4px 0 #111111, 0 14px 36px rgba(0,0,0,0.65)',
              transform: `rotate(${i === 0 ? -1.2 : i === 2 ? 1.0 : 0}deg)`,
            }}
          >
            {line.text}
          </div>
        );
      })}
    </div>
  );
};
