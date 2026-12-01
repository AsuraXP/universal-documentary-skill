import React from 'react';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { AnimatedBarChart, TimelineTrack } from '../primitives/DocumentaryPrimitives';
import { VignetteOverlay } from '../ui/Overlays';
import { progressInRange, pulseWave } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';

export const Beat01_Starter2D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat1_starter_2d', 100);
  const cam = evalCamera(localFrame, durationFrames, {
    startScale: 1.0,
    endScale: 1.055,
    startX: 16,
    endX: -18,
    startY: 8,
    endY: -10,
    mode: 'creep',
  });
  const scanX = 140 + progressInRange(localFrame, 0, durationFrames) * 1640;
  const glow = pulseWave(localFrame, 28, 0.45, 1.0);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#0C1320', position: 'relative', overflow: 'hidden' }}>
      <ParallaxLayer cam={cam} depthFactor={0.72}>
        <svg width={1920} height={1080}>
          <defs>
            <pattern id="starter-grid" width={80} height={80} patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#1E293B" strokeWidth={1.5} />
            </pattern>
          </defs>
          <rect width={1920} height={1080} fill="url(#starter-grid)" />
          <line x1={scanX} y1={90} x2={scanX} y2={990} stroke="#38BDF8" strokeOpacity={0.22} strokeWidth={3} />
          <circle cx={1540} cy={360} r={210} fill="none" stroke="#38BDF8" strokeOpacity={0.14 * glow} strokeWidth={3} />
          <circle cx={1540} cy={360} r={140} fill="none" stroke="#F5C43D" strokeOpacity={0.18 * glow} strokeWidth={2.5} strokeDasharray="10 8" />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080}>
          <text
            x={110}
            y={94}
            fontFamily="'TechMono', monospace"
            fontWeight={700}
            fontSize={24}
            fill="#38BDF8"
            letterSpacing="0.12em"
          >
            UNIVERSAL DOCUMENTARY ENGINE // STARTER 2D
          </text>
          <text
            x={110}
            y={174}
            fontFamily="'Barlow Condensed', sans-serif"
            fontWeight={700}
            fontSize={62}
            fill="#F8FAFC"
          >
            MODULAR VECTOR GRAPHICS &amp; AUTO-PACED TIMELINE
          </text>

          <rect x={110} y={230} width={1040} height={420} rx={16} fill="#111C2D" stroke="#334155" strokeWidth={3} />
          <AnimatedBarChart
            x={145}
            y={255}
            width={970}
            height={370}
            title="RENDER & AUDIO PIPELINE LAYERS"
            localFrame={localFrame}
            startFrame={4}
            data={[
              { label: '2D SVG Graphics', value: 92, displayValue: '1080p' },
              { label: 'Auto-Paced VO', value: 84, displayValue: '-14.2 LUFS', highlight: true },
              { label: 'DOM + Render QA', value: 98, displayValue: 'STRICT' },
            ]}
          />

          <rect x={1210} y={230} width={600} height={420} rx={16} fill="#111C2D" stroke="#334155" strokeWidth={3} />
          <text x={1250} y={295} fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={34} fill="#F8FAFC">
            LIVE TELEMETRY STATUS
          </text>
          <circle cx={1510} cy={455} r={88 + 10 * glow} fill="#0F172A" stroke="#38BDF8" strokeWidth={5} />
          <circle cx={1510} cy={455} r={44} fill="#F5C43D" fillOpacity={0.2 + 0.35 * glow} stroke="#F5C43D" strokeWidth={3} />
          <text x={1510} y={464} textAnchor="middle" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={26} fill="#F8FAFC">
            {`F:${String(localFrame).padStart(3, '0')}`}
          </text>

          <TimelineTrack
            x={190}
            y={840}
            width={1540}
            localFrame={localFrame}
            startFrame={8}
            milestones={[
              { date: 'STAGE 01', title: 'Audit & Auto-Pace' },
              { date: 'STAGE 02', title: 'Voice & Sound Mix', highlight: true },
              { date: 'STAGE 03', title: 'Hybrid 2D + 3D QA' },
            ]}
          />
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
