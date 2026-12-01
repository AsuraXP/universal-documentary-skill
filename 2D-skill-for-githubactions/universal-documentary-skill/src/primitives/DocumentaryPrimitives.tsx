import React from 'react';
import { progressInRange, springPop, stagger } from '../utils/motion';

const DEFAULT_INK = '#0B0F17';
const easeOut01 = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export interface ChartDatum {
  label: string;
  value: number;
  displayValue?: string;
  color?: string;
  highlight?: boolean;
}

/**
 * Crisp inked horizontal bar chart / comparison race for Economics, Science, & Journalism beats.
 */
export const AnimatedBarChart: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  title?: string;
  data: ChartDatum[];
  localFrame: number;
  startFrame?: number;
  barColor?: string;
  highlightColor?: string;
  inkColor?: string;
  labelColor?: string;
}> = ({
  x,
  y,
  width,
  height,
  title,
  data,
  localFrame,
  startFrame = 4,
  barColor = '#38BDF8',
  highlightColor = '#F5C43D',
  inkColor = DEFAULT_INK,
  labelColor = '#E2E8F0',
}) => {
  const maxVal = Math.max(1e-6, ...data.map((d) => d.value));
  const topPad = title ? 56 : 16;
  const labelW = Math.min(260, width * 0.32);
  const valW = 120;
  const trackW = Math.max(80, width - labelW - valW - 24);
  const rowH = (height - topPad - 12) / Math.max(1, data.length);
  const barH = Math.min(44, rowH * 0.58);

  return (
    <g transform={`translate(${x}, ${y})`}>
      {title && (
        <text
          x={0}
          y={30}
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight={700}
          fontSize={34}
          fill={labelColor}
          letterSpacing="0.04em"
        >
          {title}
        </text>
      )}
      {/* Reference grid lines */}
      {[0.25, 0.5, 0.75, 1.0].map((frac, idx) => (
        <line
          key={idx}
          x1={labelW + trackW * frac}
          y1={topPad}
          x2={labelW + trackW * frac}
          y2={height - 8}
          stroke={labelColor}
          strokeOpacity={0.14}
          strokeWidth={1.5}
          strokeDasharray="6 6"
        />
      ))}
      {data.map((d, i) => {
        const p = stagger(localFrame, i, 4, startFrame, 22);
        const e = easeOut01(p);
        const w = trackW * (d.value / maxVal) * e;
        const cy = topPad + i * rowH + rowH * 0.5;
        const fill = d.color || (d.highlight ? highlightColor : barColor);
        return (
          <g key={d.label} opacity={Math.min(1, p * 2.2)}>
            <text
              x={labelW - 14}
              y={cy + 8}
              textAnchor="end"
              fontFamily="'Barlow Condensed', sans-serif"
              fontWeight={700}
              fontSize={24}
              fill={labelColor}
            >
              {d.label}
            </text>
            <rect
              x={labelW}
              y={cy - barH / 2}
              width={Math.max(4, w)}
              height={barH}
              rx={5}
              fill={fill}
              stroke={inkColor}
              strokeWidth={3}
            />
            <text
              x={labelW + Math.max(4, w) + 12}
              y={cy + 8}
              fontFamily="'TechMono', monospace"
              fontWeight={700}
              fontSize={22}
              fill={d.highlight ? highlightColor : labelColor}
            >
              {d.displayValue ?? Math.round(d.value * e).toString()}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/**
 * Inked SVG line + area chart with progressive draw-in and live leading marker.
 */
export const AnimatedLineChart: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  points: { label: string; value: number }[];
  localFrame: number;
  startFrame?: number;
  durationFrames?: number;
  strokeColor?: string;
  fillColor?: string;
  axisColor?: string;
  labelColor?: string;
  unitSuffix?: string;
  decimals?: number;
}> = ({
  x,
  y,
  width,
  height,
  points,
  localFrame,
  startFrame = 4,
  durationFrames = 44,
  strokeColor = '#38BDF8',
  fillColor = '#38BDF8',
  axisColor = '#475569',
  labelColor = '#E2E8F0',
  unitSuffix = '',
  decimals,
}) => {
  if (!points || points.length === 0) return null;
  const prog = progressInRange(localFrame, startFrame, startFrame + durationFrames);
  const vals = points.map((p) => p.value);
  const minV = Math.min(...vals);
  const maxV = Math.max(minV + 1e-6, ...vals);
  const autoDecimals = decimals ?? (maxV - minV < 10 ? 1 : 0);
  const padL = 62;
  const padR = 30;
  const padT = 24;
  const padB = 46;
  const plotW = Math.max(60, width - padL - padR);
  const plotH = Math.max(60, height - padT - padB);

  const coords = points.map((p, i) => ({
    px: padL + (i / Math.max(1, points.length - 1)) * plotW,
    py: padT + (1 - (p.value - minV) / (maxV - minV)) * plotH,
    label: p.label,
    value: p.value,
  }));

  const floatIdx = prog * Math.max(0, coords.length - 1);
  const fullCount = Math.floor(floatIdx);
  const frac = floatIdx - fullCount;

  const vis: { px: number; py: number }[] = coords.slice(0, fullCount + 1);
  if (fullCount < coords.length - 1) {
    const a = coords[fullCount];
    const b = coords[fullCount + 1];
    vis.push({ px: a.px + (b.px - a.px) * frac, py: a.py + (b.py - a.py) * frac });
  }
  const lineD = vis.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.px.toFixed(1)} ${c.py.toFixed(1)}`).join(' ');
  const head = vis[vis.length - 1] || coords[0];
  const areaD = vis.length >= 2 ? `${lineD} L ${head.px.toFixed(1)} ${padT + plotH} L ${vis[0].px.toFixed(1)} ${padT + plotH} Z` : '';

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Axes */}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={axisColor} strokeWidth={2.5} />
      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={axisColor} strokeWidth={2.5} />
      {[0.25, 0.5, 0.75].map((f, idx) => (
        <line
          key={idx}
          x1={padL}
          y1={padT + plotH * f}
          x2={padL + plotW}
          y2={padT + plotH * f}
          stroke={axisColor}
          strokeOpacity={0.35}
          strokeWidth={1.5}
          strokeDasharray="6 6"
        />
      ))}
      {areaD && <path d={areaD} fill={fillColor} fillOpacity={0.18} />}
      {lineD && <path d={lineD} fill="none" stroke={strokeColor} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
      {coords.map((c, idx) => {
        if (idx % Math.max(1, Math.floor(coords.length / 5)) !== 0 && idx !== coords.length - 1) return null;
        return (
          <text
            key={c.label}
            x={c.px}
            y={padT + plotH + 30}
            textAnchor="middle"
            fontFamily="'TechMono', monospace"
            fontSize={18}
            fill={labelColor}
            fillOpacity={0.8}
          >
            {c.label}
          </text>
        );
      })}
      <circle cx={head.px} cy={head.py} r={9} fill={strokeColor} stroke={DEFAULT_INK} strokeWidth={3} />
      <text
        x={head.px > padL + plotW * 0.78 ? head.px - 14 : head.px + 14}
        y={Math.max(padT + 20, head.py - 12)}
        textAnchor={head.px > padL + plotW * 0.78 ? 'end' : 'start'}
        fontFamily="'TechMono', monospace"
        fontWeight={700}
        fontSize={22}
        fill={strokeColor}
      >
        {`${(minV + (head ? (1 - (head.py - padT) / plotH) * (maxV - minV) : 0)).toFixed(autoDecimals)}${unitSuffix}`}
      </text>
    </g>
  );
};

/**
 * Horizontal Historical / Process Timeline Track with staggered milestone badges.
 */
export const TimelineTrack: React.FC<{
  x: number;
  y: number;
  width: number;
  milestones: { date: string; title: string; highlight?: boolean }[];
  localFrame: number;
  startFrame?: number;
  accentColor?: string;
  textColor?: string;
  trackColor?: string;
}> = ({
  x,
  y,
  width,
  milestones,
  localFrame,
  startFrame = 4,
  accentColor = '#F5C43D',
  textColor = '#F8FAFC',
  trackColor = '#334155',
}) => {
  const prog = progressInRange(localFrame, startFrame, startFrame + 42);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1={0} y1={0} x2={width} y2={0} stroke={trackColor} strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={width * prog} y2={0} stroke={accentColor} strokeWidth={5} strokeLinecap="round" />
      {milestones.map((m, i) => {
        const mx = (i / Math.max(1, milestones.length - 1)) * width;
        const pop = springPop(localFrame, startFrame + i * 8, 12);
        const up = i % 2 === 0;
        return (
          <g key={m.date + m.title} transform={`translate(${mx}, 0) scale(${pop})`} opacity={pop}>
            <circle cx={0} cy={0} r={m.highlight ? 13 : 9} fill={m.highlight ? accentColor : '#38BDF8'} stroke={DEFAULT_INK} strokeWidth={3.5} />
            <text
              x={0}
              y={up ? -30 : 38}
              textAnchor="middle"
              fontFamily="'TechMono', monospace"
              fontWeight={700}
              fontSize={20}
              fill={accentColor}
            >
              {m.date}
            </text>
            <text
              x={0}
              y={up ? -66 : 76}
              textAnchor="middle"
              fontFamily="'Barlow Condensed', sans-serif"
              fontWeight={700}
              fontSize={26}
              fill={textColor}
            >
              {m.title}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/**
 * Editorial Primary-Source Quote / Newspaper Excerpt with animated highlighter sweep.
 */
export const DocumentQuoteCard: React.FC<{
  x: number;
  y: number;
  width: number;
  lines: string[];
  highlightLineIndex?: number;
  attribution?: string;
  localFrame: number;
  startFrame?: number;
  paperColor?: string;
  textColor?: string;
  highlightColor?: string;
}> = ({
  x,
  y,
  width,
  lines,
  highlightLineIndex = 0,
  attribution,
  localFrame,
  startFrame = 6,
  paperColor = '#F4EFE4',
  textColor = '#18181B',
  highlightColor = '#FDE047',
}) => {
  const pop = springPop(localFrame, startFrame, 12);
  const hlProg = progressInRange(localFrame, startFrame + 10, startFrame + 32);
  const lineH = 52;
  const height = 64 + lines.length * lineH + (attribution ? 44 : 18);

  return (
    <g transform={`translate(${x}, ${y}) scale(${0.92 + 0.08 * pop})`} opacity={pop}>
      <rect x={8} y={10} width={width} height={height} rx={10} fill="#000000" fillOpacity={0.35} />
      <rect x={0} y={0} width={width} height={height} rx={10} fill={paperColor} stroke={DEFAULT_INK} strokeWidth={4} />
      {lines.map((line, i) => {
        const ty = 64 + i * lineH;
        const isHl = i === highlightLineIndex;
        return (
          <g key={i}>
            {isHl && (
              <rect
                x={32}
                y={ty - 32}
                width={Math.max(0, (width - 64) * hlProg)}
                height={40}
                rx={4}
                fill={highlightColor}
                fillOpacity={0.78}
              />
            )}
            <text
              x={38}
              y={ty}
              fontFamily="'EditorialSerif', serif"
              fontWeight={isHl ? 700 : 400}
              fontSize={30}
              fill={textColor}
            >
              {line}
            </text>
          </g>
        );
      })}
      {attribution && (
        <text
          x={width - 36}
          y={height - 26}
          textAnchor="end"
          fontFamily="'TechMono', monospace"
          fontWeight={700}
          fontSize={19}
          fill="#52525B"
        >
          {`— ${attribution}`}
        </text>
      )}
    </g>
  );
};

/**
 * Clean geometric documentary scene transition mask overlay (call inside final frames of a beat).
 */
export const TransitionWipe: React.FC<{
  localFrame: number;
  startFrame: number;
  durationFrames?: number;
  kind?: 'wipeRight' | 'splitShutter' | 'crossFade';
  color?: string;
}> = ({
  localFrame,
  startFrame,
  durationFrames = 10,
  kind = 'wipeRight',
  color = '#070B14',
}) => {
  const p = progressInRange(localFrame, startFrame, startFrame + durationFrames);
  if (p <= 0) return null;
  if (kind === 'crossFade') {
    return <div style={{ position: 'absolute', inset: 0, backgroundColor: color, opacity: p, pointerEvents: 'none' }} />;
  }
  if (kind === 'splitShutter') {
    const h = 540 * easeOut01(p);
    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: h, backgroundColor: color }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h, backgroundColor: color }} />
      </div>
    );
  }
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: `${100 * easeOut01(p)}%`,
        backgroundColor: color,
        pointerEvents: 'none',
      }}
    />
  );
};
