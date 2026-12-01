#!/usr/bin/env node
/**
 * Headless DOM Layout, Safe-Area & Bounding-Box Collision Auditor.
 * Uses Remotion's bundled Chromium + @remotion/bundler to inspect live rendered DOM rects
 * at early/mid/end frames of every beat:
 * 1. Viewport safe-margin check (no visible text clipping outside [6..1914] x [6..1074])
 * 2. Text-on-text bounding-box collision check (intersection >= 4px in X & Y)
 * 3. Icon/LED/dot-on-text collision inside shared SVG <g> groups
 * 4. Saves deliverables/layout_audit.json
 */
const fs = require('fs');
const path = require('path');
const { bundle } = require('@remotion/bundler');
const { openBrowser, selectComposition, RenderInternals } = require('@remotion/renderer');

const rendererDist = path.dirname(require.resolve('@remotion/renderer'));
const { setPropsAndEnv } = require(path.join(rendererDist, 'set-props-and-env'));
const { seekToFrame } = require(path.join(rendererDist, 'seek-to-frame'));

async function main() {
  const compId = process.argv[2] || 'MainVideo';
  const planPath = process.argv[3] || 'src/audio_plan.json';
  const prebuiltBundle = process.argv[4] || null;
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  const beats = plan.beats || [];

  const bundleUrl = prebuiltBundle
    ? path.resolve(prebuiltBundle)
    : await bundle({
        entryPoint: path.resolve('src/index.ts'),
        onProgress: () => {},
      });

  const serverRes = await RenderInternals.makeOrReuseServer(
    undefined,
    {
      webpackConfigOrServeUrl: bundleUrl,
      port: undefined,
      remotionRoot: process.cwd(),
      offthreadVideoThreads: 0,
      logLevel: 'error',
      indent: false,
      offthreadVideoCacheSizeInBytes: null,
      binariesDirectory: null,
      forceIPv4: false,
      sampleRate: 48000,
    },
    { onDownload: () => undefined }
  );

  const browser = await openBrowser('chrome-headless-shell', {
    chromiumOptions: { gl: 'swangle' },
  });

  const warnings = [];
  const inspected = [];

  try {
    const composition = await selectComposition({
      serveUrl: serverRes.server.serveUrl,
      id: compId,
      chromiumOptions: { gl: 'swangle' },
    });

    const page = await browser.newPage({ context: () => null, logLevel: 'error' });
    await page.setViewport({
      width: composition.width,
      height: composition.height,
      deviceScaleFactor: 1,
    });

    await setPropsAndEnv({
      serializedInputPropsWithCustomSchema: JSON.stringify({}),
      envVariables: {},
      page,
      serveUrl: serverRes.server.serveUrl,
      initialFrame: 0,
      attempt: 1,
      timeoutInMilliseconds: 30000,
      proxyPort: null,
      retriesRemaining: 1,
      audioEnabled: false,
      videoEnabled: true,
      indent: false,
      logLevel: 'error',
      onServeUrlVisited: () => undefined,
      isMainTab: true,
      mediaCacheSizeInBytes: null,
      preferredEffectBackend: 'auto',
      initialMemoryAvailable: null,
      darkMode: false,
      sampleRate: 48000,
    });

    await page.evaluate(
      (id, dur, fps, h, w, dc, doName, dvif, dpf, dpp, dsr) => {
        window.remotion_setBundleMode({
          type: 'composition',
          compositionName: id,
          serializedResolvedPropsWithSchema: JSON.stringify({}),
          compositionDurationInFrames: dur,
          compositionFps: fps,
          compositionHeight: h,
          compositionWidth: w,
          compositionDefaultCodec: dc,
          compositionDefaultOutName: doName,
          compositionDefaultVideoImageFormat: dvif,
          compositionDefaultPixelFormat: dpf,
          compositionDefaultProResProfile: dpp,
          compositionDefaultSampleRate: dsr,
        });
      },
      composition.id,
      composition.durationInFrames,
      composition.fps,
      composition.height,
      composition.width,
      composition.defaultCodec,
      composition.defaultOutName,
      composition.defaultVideoImageFormat,
      composition.defaultPixelFormat,
      composition.defaultProResProfile,
      composition.defaultSampleRate
    );

    const seenWarnings = new Set();
    for (const b of beats) {
      if (b.isCard) continue;
      const maxF = b.fromFrame + Math.max(0, b.durationFrames - 1);
      const sampleFrames = [...new Set([
        Math.min(maxF, b.fromFrame + Math.min(8, Math.floor(b.durationFrames / 4))),
        Math.min(maxF, b.fromFrame + Math.floor(b.durationFrames / 2)),
        Math.max(b.fromFrame, Math.min(maxF, b.fromFrame + Math.max(0, b.durationFrames - 5))),
      ])];
      for (const frame of sampleFrames) {
        await seekToFrame({
          frame,
          videoEnabled: true,
          audioEnabled: false,
          page,
          composition: composition.id,
          timeoutInMilliseconds: 30000,
          indent: false,
          logLevel: 'error',
          attempt: 0,
        });

        const res = await page.evaluate(() => {
          const isVisible = (el) => {
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.15) return false;
            let cur = el;
            while (cur && cur.nodeType === 1) {
              const cst = getComputedStyle(cur);
              if (parseFloat(cst.opacity) < 0.15 || cst.display === 'none') return false;
              cur = cur.parentElement;
            }
            return true;
          };

          const textBoxes = [];
          const pushText = (el, txt) => {
            if (!txt || !isVisible(el)) return;
            const r = el.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) return;
            textBoxes.push({
              text: txt.slice(0, 42),
              x: r.left,
              y: r.top,
              r: r.right,
              b: r.bottom,
              w: r.width,
              h: r.height,
            });
          };

          document.querySelectorAll('svg text').forEach((el) => pushText(el, el.textContent.trim()));
          document.querySelectorAll('div, span, p, h1, h2, h3').forEach((el) => {
            if (el.closest('svg')) return;
            const hasElChildren = Array.from(el.children).some((c) => c.tagName !== 'BR' && c.tagName !== 'SPAN');
            if (!hasElChildren && el.textContent.trim().length > 0 && el.innerText) {
              pushText(el, el.textContent.trim());
            }
          });

          const boxes = textBoxes.filter(
            (a, i) =>
              !textBoxes.some(
                (b, j) =>
                  i !== j &&
                  b.text === a.text &&
                  Math.abs(b.x - a.x) < 2 &&
                  Math.abs(b.y - a.y) < 2 &&
                  j > i
              )
          );

          const issues = [];
          for (const bx of boxes) {
            if (bx.x < 6 || bx.r > 1914 || bx.y < 6 || bx.b > 1074) {
              issues.push(
                `Text clipped near viewport edge: "${bx.text}" [${Math.round(bx.x)},${Math.round(bx.y)}..${Math.round(bx.r)},${Math.round(bx.b)}]`
              );
            }
          }

          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              const A = boxes[i], B = boxes[j];
              const ox = Math.min(A.r, B.r) - Math.max(A.x, B.x);
              const oy = Math.min(A.b, B.b) - Math.max(A.y, B.y);
              if (ox >= 4 && oy >= 4) {
                issues.push(`Text overlap (${Math.round(ox)}x${Math.round(oy)}px): "${A.text}" vs "${B.text}"`);
              }
            }
          }

          document.querySelectorAll('svg g').forEach((g) => {
            if (!isVisible(g)) return;
            const directTexts = Array.from(g.children).filter(
              (c) => c.tagName.toLowerCase() === 'text' && isVisible(c)
            );
            const directDots = Array.from(g.children).filter(
              (c) => c.tagName.toLowerCase() === 'circle' && isVisible(c)
            );
            for (const t of directTexts) {
              const tr = t.getBoundingClientRect();
              for (const d of directDots) {
                const dr = d.getBoundingClientRect();
                if (dr.width > 40 || dr.width < 4) continue;
                const ox = Math.min(tr.right, dr.right) - Math.max(tr.left, dr.left);
                const oy = Math.min(tr.bottom, dr.bottom) - Math.max(tr.top, dr.top);
                if (ox > 1 && oy > 1) {
                  issues.push(`Badge circle touches label "${t.textContent.trim().slice(0, 32)}"`);
                }
              }
            }
          });

          return { count: boxes.length, issues };
        });

        inspected.push({ beatId: b.id, frame, textCount: res.count, issueCount: res.issues.length });
        for (const msg of res.issues) {
          const full = `[${b.id}] ${msg}`;
          if (!seenWarnings.has(full)) {
            seenWarnings.add(full);
            warnings.push(full);
          }
        }
      }
    }
  } finally {
    await browser.close({ silent: true });
    await serverRes.cleanupServer(true);
  }

  fs.mkdirSync('deliverables', { recursive: true });
  fs.writeFileSync('deliverables/layout_audit.json', JSON.stringify({ inspected, warnings }, null, 2));
  console.log(`DOM Layout Audit | checked ${inspected.length} frames | warnings=${warnings.length}`);
  for (const w of warnings) console.log(`  LAYOUT WARNING: ${w}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
