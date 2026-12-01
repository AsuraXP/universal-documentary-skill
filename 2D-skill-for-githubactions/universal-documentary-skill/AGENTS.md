# Agent Operating Instructions — Universal Documentary & Explainer Video Engine

You are operating inside the **Universal Documentary & Explainer Video Engine** folder.
When the user gives you a video topic, script, brief, or idea, execute a **fully agent-driven end-to-end production** following `SKILL.md` without asking redundant questions or pausing for unnecessary approvals (unless the user explicitly asks for step-by-step Director Gates).

## Choosing Local / Sandbox vs. GitHub Actions Parallel Render
- **Local / Sandbox Render (`<= 60s` or mostly 2D):** Run `python3 scripts/build_video.py MainVideo src/audio_plan.json` directly so you can iterate fast and inspect `deliverables/storyboard_contact_sheet.png` right away.
- **GitHub Actions Parallel Matrix Render (`> 60s`, heavy 3D, or when connected to a GitHub repo):**
  1. Do **pre-flight checks locally first** if Node/Python are available (`python3 scripts/audit_plan.py src/audio_plan.json --auto-pace --strict`, `python3 scripts/generate_audio_and_sfx.py src/audio_plan.json`, `node scripts/audit_layout.cjs MainVideo src/audio_plan.json`) so pacing, VO, and DOM layout bugs are caught in seconds before dispatching CI.
  2. Push your updated `src/` files (`src/audio_plan.json`, `src/MainVideo.tsx`, `src/scenes/*.tsx`, and any `src/audio/*.wav`) via GitHub connector tools or `git push`.
  3. `.github/workflows/render-video.yml` automatically prepares the single Remotion bundle + audio mix, runs parallel `ubuntu-latest` matrix render jobs, stitches/muxes with FFmpeg, runs `audit_render.py --strict`, and uploads `video-deliverables` (`final_video.mp4`, `subtitles.srt`, `qa_report.json`, `storyboard_contact_sheet*.png`).

## Mandatory Execution Checklist
1. **Environment Check (Once for local runs):** If `node_modules/@remotion/cli`, `ffmpeg`, or Piper TTS is missing, `build_video.py` runs `bash ./setup.sh` automatically.
2. **Clean Slate:** Run `python3 scripts/new_project.py --title "<Topic>"` to clear starter/previous scenes before writing new scenes. (Keep `examples/` untouched as read-only reference.)
3. **Research & Design (`SKILL.md` Sections 1–3):**
   - Fact-check claims, numbers, and dates via web search/fetch and record `sources` in `src/audio_plan.json`.
   - Choose the right visual mode(s) (`A` schematic, `B` editorial/data/maps, `C` character-driven, `D` hybrid 2D + targeted 3D) and adapt color, typography, pacing, soundscapes, and camera grammar to the subject.
   - Ensure zero consecutive beats share the same `framing`, continuous motion throughout every beat (`earlyMad` and `lateMad`), and topic-native opening & closing shots.
4. **Code & Dynamic Timing (`SKILL.md` Section 4):**
   - Author bespoke TSX beat scenes in `src/scenes/` using `getBeatTiming(...)`, `DocumentaryPrimitives.tsx`, `UniversalCharacter.tsx`, and `ThreeHelpers.tsx`.
   - Wire `src/MainVideo.tsx` dynamically to `src/audio_plan.json` beat timings so `--auto-pace` works cleanly.
5. **Strict Zero-Warning Verification (`SKILL.md` Section 6):**
   - Ensure `plan_audit.json`, `layout_audit.json`, and `qa_report.json` finish with `warnings: []`.
   - Visually inspect `deliverables/storyboard_contact_sheet.png` before delivering `final_video.mp4` and `subtitles.srt`.
