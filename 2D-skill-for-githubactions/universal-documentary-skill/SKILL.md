---
name: universal-documentary-video
description: Self-healing 2D + targeted-3D documentary and explainer video skill built on Remotion, React Three Fiber, Piper/external TTS, procedural sound design & musical underscore, extensible character rigs, and automated DOM + visual-continuity QA. Adapts format, pacing, and visual language to any genre (science, software, economics, history, journalism, biography, product) at 1920x1080 30fps H.264.
---

# Universal Documentary & Explainer Video Skill (v2)

> **Self-Driving Workspace Rule:** Everything runs from this directory (containing `package.json`, `AGENTS.md`, `CLAUDE.md`, `scripts/`, `src/`, `public/`, and `examples/`). When starting a new video, run `python3 scripts/new_project.py --title "..."` to wipe previous `src/scenes/` and `deliverables/` while keeping core engine modules and `examples/` intact.

---

## 0. First-Time Environment Check

If `node_modules/`, `ffmpeg`, or Piper voices are not yet installed in the environment, run:

```bash
bash ./setup.sh          # Installs ffmpeg, Chromium libs, npm deps, Piper TTS, and default voices (ryan, lessac)
# Optional: bash ./setup.sh --all-voices   # Pre-downloads all 6 documentary voices
```

---

## 1. Choose the Right Visual Format First (Adaptable Across Genres)

Before drawing a frame or writing narration, pick the visual language that fits **this specific subject** — never force every topic into stick figures, black cards, or indoor rooms:

| Visual Mode | Best Suited For | Primary Visual Elements |
|---|---|---|
| **A. Technical / Schematic Motion Graphics** | Software architecture, physics, math, biotech, engineering, product internals | Animated vector diagrams, particle/signal flows, interactive UI callouts, equations, clean geometric morphs |
| **B. Editorial / Data & Cartographic Journalism** | Economics, finance, geopolitics, investigations, timelines, essays | Geographic contours, `AnimatedBarChart`, `AnimatedLineChart`, `TimelineTrack`, `DocumentQuoteCard`, kinetic type |
| **C. Character-Driven Narrative** | Biographies, history, human stories, workplace/social skits, case studies | Expressive rigs (`src/rig/UniversalCharacter.tsx` + custom attire/props), choreographed blocking, spatial storytelling |
| **D. Hybrid 2D + Targeted 3D (`@remotion/three`)** | Any genre when spatial depth earns a reveal | Crisp 2D beats paired with selective 3D fly-ins, orbiting hardware/molecules/architecture, terrain, or multi-plane 3D dioramas |

Blend modes freely across a video (e.g., an economics documentary mixing Mode B animated bar/line races, Mode B highlighted document excerpts, Mode C narrative vignettes, and Mode D 3D spatial scale reveals).

---

## 2. Execution Modes: Autopilot vs. Director Gates

- **Autopilot Mode (default — zero blocking prompts or pauses):**
  1. **Never pause on interactive user prompts** unless the user explicitly asks for step-by-step review or custom voice casting — default to offline Piper TTS (`ryan`, `lessac`, `joe`, `amy`, `alan`, `jenny`) and deterministic code/SVG/3D.
  2. Fact-check claims, dates, and numbers via web search/fetch and record `sources` inside `src/audio_plan.json`.
  3. Reset `src/scenes/` and `deliverables/` cleanly via `python3 scripts/new_project.py --title "..."`.
  4. Complete the **Pre-Production Design Contract** (Section 3) and author `src/audio_plan.json` (with `visualMode`, `framing`, `is3D`, `speechOffsetSec`, `ambientBed`, `underscore`, `sfxCues`, `sources`).
  5. Author bespoke scenes in `src/scenes/` wired dynamically via `getBeatTiming(...)` (`src/utils/timings.ts`) + `src/MainVideo.tsx` reading beat durations from `src/audio_plan.json` — **never hardcode fixed frame counts or reaction offsets inside TSX scenes** so `--auto-pace` can safely rebalance pacing.
  6. Run `python3 scripts/build_video.py MainVideo src/audio_plan.json` (`--auto-pace` + `--strict`). Treat **any** error or warning in `deliverables/plan_audit.json`, `deliverables/layout_audit.json`, or `deliverables/qa_report.json` as a build blocker: fix and rebuild until `warnings: []`.
  7. Visually inspect `deliverables/storyboard_contact_sheet.png` and `deliverables/motion_strip_5fps.png`, then deliver `deliverables/final_video.mp4` and `deliverables/subtitles.srt` (copy to the user's workspace root if needed so ephemeral build dirs aren't missed).

- **Director Gates Mode (only when requested or for long multi-minute reviews):**
  - **Gate 1 — Narrative Spine & Beat Plan:** Verified facts, pacing structure, and per-beat visual concepts (location, framing, motion, 2D vs. 3D choice).
  - **Gate 2 — Style / Cast / Key Visual Proof:** Character sheet or 2–3 style frames.
  - **Gate 3 — Storyboard Contact Sheet & Motion Strip:** Rhythm, legibility, and diversity review before final delivery.

---

## 3. Pre-Production Craftsmanship Contract ("Rack Your Brain")

Answer these five design questions from scratch for **each beat** — never copy a beat order or room layout from a previous video:

1. **Genre-Appropriate Narrative Pacing:**
   - Do **not** force dramatic silence cards or deadpan close-ups if the genre calls for crisp analytical progression.
   - *Data/Science/Tech:* Hook question -> System overview -> Step-by-step mechanism -> Quantitative payoff -> Takeaway.
   - *Narrative/History/Drama:* Inciting moment -> Stakes/constraint -> Escalating tension -> Turning decision -> Consequence.
   - Cut cadence: keep individual visual ideas tight (`1.5s–4.5s` per beat, or continuous multi-step reveals inside a moving shot) so momentum never stalls.
2. **Spatial & Compositional Diversity (Zero "Same-Same" Beats):**
   - **No two consecutive visual beats may share the same `framing`, horizon height, or layout skeleton.**
   - Actively vary across: wide exterior horizons, macro/micro close-ups, top-down maps or floorplans, split-screen comparisons, animated charts, low-angle horizons, isometric/3D fly-throughs, and typographic resets.
3. **True Motion Inside Every Beat:**
   - Something meaningful must evolve across **both the first half and second half** of every beat (`earlyMad` and `lateMad` are both strictly audited): characters acting with props, signals traversing nodes, lines charting data, geographical paths advancing, camera pushing into depth.
   - Never freeze scenes into static slides.
4. **Topic-Native Color & Typography:**
   - Derive a focused 3–4 color palette + font hierarchy directly from the subject (`Barlow Condensed`, `EditorialSerif`, `TechMono`, `Caveat`, `Patrick Hand`, `Permanent Marker`).
   - Avoid overexposed `#FFFFFF` full-screen rooms (`mean luma < 205` on visual beats) so linework, glow accents, and typography stay crisp.
5. **Story-Native Opening & Finale:**
   - Design the opening hook and closing shot uniquely for the topic. Never reuse generic stage props across unrelated subjects.

---

## 4. Modular Toolkit Reference (`src/`)

### A. 2D Camera, Motion Primitives, Typography & Overlays
- `src/utils/color.ts` — `darkenHex`, `lightenHex`, `hexToRgba`
- `src/utils/motion.ts` — `progressInRange`, `springPop`, `easeOutCubic`, `countUp`, `stagger`, `pulseWave`, `lerp`
- `src/utils/timings.ts` — `getBeatTiming(beatId)` + `beatProgress(localFrame, beatId)` reading live beat lengths and `speechStartLocalFrame` from `src/timings.json`
- `src/camera/CameraRig.tsx` — `evalCamera` (`creep`, `creepPunch`, `settle`, `lockedDrift`) + `ParallaxLayer` (`depthFactor`, optional `blurPx`)
- `src/ui/Overlays.tsx` — `VignetteOverlay`, `BlackTextCard` (`>= 42f / 1.4s` minimum hold, auto-fits long copy), `ChapterCard`, `PendulumStamp`, `TitleOverlay`
- `src/primitives/DocumentaryPrimitives.tsx` — `AnimatedBarChart`, `AnimatedLineChart` (supports decimal `decimals` + smart edge-safe value label), `TimelineTrack`, `DocumentQuoteCard` (animated highlighter sweep), and `TransitionWipe` (`wipeRight`, `splitShutter`, `crossFade`)
- `src/fonts.ts` — embedded base64 TTFs (`Barlow Condensed`, `Patrick Hand`, `Caveat`, `Permanent Marker`) + local `staticFile('fonts/...')` faces (`EditorialSerif`, `TechMono`) in `public/fonts/`.

### B. Extensible Character Rig (`src/rig/UniversalCharacter.tsx`)
Use when characters strengthen the story:
- Base silhouettes (`casual`, `jacket`, `formal`, `coat`, `robe`, `uniform`) + base hats (`none`, `cap`, `hat`, `helmet`, `crown`).
- **Custom Extension Slots:** Pass bespoke SVG JSX into `customTorso`, `customHeadgear`, and `customHandProp`.
- **Full Action Support:** `pose` (`idle | talking | pointing | holding | walking | sitting | shrugging`), `silhouette` + `silhouetteColor`, `noShadow`, plus dry-voice lip-sync (`loudnessPerFrame`) and natural blinks.

### C. Targeted 3D Depth (`src/three/ThreeHelpers.tsx` via `@remotion/three`)
Use 3D **strategically where spatial depth adds real storytelling value**:
- **Great uses for 3D:** Pushing a camera through an architectural opening, orbiting a 3D machine/molecule/chip/terrain model, flying across layered depth planes, revealing internal geometry.
- **Poor uses for 3D:** Rapid 1–2s talking cuts, flat charts, kinetic text cards (keep these in 2D SVG/CSS — 2D renders ~`3x` faster).
- **Mandatory 3D Safety Rules:**
  1. Always use `<SafeThreeCanvas>` (`THREE.NoToneMapping` + `SRGBColorSpace` + optional `fogColor`/`fogNear`/`fogFar`).
  2. Use `<SplineCameraRig>` (`CatmullRomCurve3`) driven deterministically by normalized progress `t` in `[0..1]`.
  3. **Doorway & Occlusion Hygiene:** Make architectural openings `>= 2.4 m` wide, hide front exterior walls once `camZ < wallZ - 0.25`, and route camera splines `>= 0.9 m` clear of objects.
  4. Use `<InkedBox>`, `<InkedCylinder>`, `<ParabolicDish>`, `<OrbitRing3D>`, `<ProceduralTerrain3D>`, `<Starfield3D>`, and `makeProceduralTexture(drawFn, w, h)` so 2D and 3D beats share cohesive inked polish.
  5. **Always pass `--gl=swangle`** when rendering Three.js via Remotion CLI (`--concurrency=1` for WebGL chunks on low-RAM sandboxes). Tag every beat in `src/audio_plan.json` with `"is3D": true|false` so `scripts/build_video.py` handles 2D (`<= 240f` @ `--concurrency=2`) vs. 3D (`<= 75f` @ `--concurrency=1 --gl=swangle`) chunking automatically.

---

## 5. Flexible Voice, Sound Design & Lip-Sync

- **Offline Piper Cast (default):** `ryan`, `lessac`, `joe`, `amy`, `alan`, `jenny` — cached deterministically in `${PIPER_CACHE_DIR:-~/.cache/doc-video-engine/vo_cache}` with models stored in `${PIPER_VOICES_DIR:-~/.cache/doc-video-engine/voices}` (auto-downloaded on demand without consuming `/tmp` RAM).
- **Custom / Non-English Voices:** Synthesize WAVs into `src/audio/` and wire via `externalVoiceWav` in `src/audio_plan.json`.
- **SFX & Soundscapes:**
  - Procedural SFX (`whoosh`, `click`, `typewriter`, `thud`, `chime`, `riser`, `sub_drop`, `ui_pop`, `paper_flip`, `water_splash`, `metallic_ring`, `telemetry_ping`, `radar_sweep`, `lock_chord`, `custom_wav`) with stereo `pan` (`-1..1`).
  - Contiguous `ambientBed` (`room_tone`, `wind_open`, `water_flow`, `city_rain`, `crowd_murmur`, `electronic_hum`, `fire_crackle`, `none`) + procedural `underscore` (`none`, `tension_pulse`, `wonder_pad`, `investigative_pluck`, `driving_tech`) merged across matching beats and smoothly cosine-crossfaded (`0.42s`) on changes, sidechain-ducked ~6 dB under speech, and EBU R128 mastered to `-14.2 LUFS` / `-1.2 dBFS`.
  - Character `loudnessPerFrame` is always computed from **dry narration only** (`src/timings.json`).

---

## 6. Build, Self-Healing Autopilot Pipeline & Strict Quality Gate

```bash
python3 scripts/build_video.py MainVideo src/audio_plan.json
```

Enforces **four automated QA & self-healing layers** (`--auto-pace` + `--strict` by default):
1. **Pre-Render Auto-Pace & Script Gate (`scripts/audit_plan.py`):** Caches deterministic VO durations (`0.000s` drift vs mix), auto-pads breath margins (`>= 0.25s`), trims dead tails (`> 1.25s`), enforces contiguous frames, `is3D >= 1.8s`, anti-slop prose checks, WPM limits, and `framing` diversity.
2. **Audio Mix, Mastering & Captions (`scripts/generate_audio_and_sfx.py`):** Reuses cached VO or `externalVoiceWav`, mixes stereo SFX, merges/crossfades ambience & underscore, sidechain-ducks, normalizes to `-14.2 LUFS`, exports `public/audio_mix.wav`, updates `src/timings.json`, and writes `deliverables/subtitles.srt`.
3. **Headless DOM Layout Gate (`scripts/audit_layout.cjs`):** Inspects live Chromium `getBoundingClientRect()` bounds across every non-card beat to catch edge clipping, text collisions, and SVG badge overlaps -> `deliverables/layout_audit.json`.
4. **Strict Post-Render Gate (`scripts/audit_render.py`):** Single-pass streaming grayscale extraction for 3-point motion MAD (`earlyMad`, `lateMad`, `fullMad`), contrast span, edge bleed, local-window beat diversity, `ebur128`, `silencedetect`, A/V sync (`<= 0.08s`), paginated storyboard contact sheets (`storyboard_contact_sheet.png`), and `motion_strip_5fps.png` -> `deliverables/qa_report.json`.

---

## 7. Scaling, GitHub Actions Parallel Render & Reference Examples

- **Automatic Hardware Scaling:** `scripts/build_video.py` inspects host CPU cores and RAM automatically (`<= 3 GB` sandboxes use `240f` 2D @ `--concurrency=2` and `75f` 3D @ `--concurrency=1 --gl=swangle`; `>= 6 GB` CI/workstations scale up to `300f` 2D @ `--concurrency=4` and `120f` 3D @ `--concurrency=2`).
- **Parallel Cloud Rendering (`.github/workflows/render-video.yml`):**
  - Push `src/` changes or trigger `workflow_dispatch` to fan out across 3 CI stages:
    1. `prepare`: runs `audit_plan.py --auto-pace --strict`, `generate_audio_and_sfx.py`, single `remotion bundle`, `audit_layout.cjs`, and emits a cost-weighted matrix (`--prepare-ci`).
    2. `render`: fans out up to `max_jobs` parallel `ubuntu-latest` runners (`--render-ci-job N`).
    3. `finalize`: stitches chunks, muxes `audio_mix.wav`, runs `audit_render.py --strict` (`--stitch-ci`), and uploads `video-deliverables` (`final_video.mp4`, `subtitles.srt`, `qa_report.json`, `storyboard_contact_sheet*.png`).
- **Reference Examples (Read-Only):**
  - `examples/voyager_demo/` — Hybrid 2D + 3D space science documentary
  - `examples/caesar_demo/` — Character-driven narrative history documentary
