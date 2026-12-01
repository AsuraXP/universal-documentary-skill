# Universal Documentary & Explainer Video Engine

A self-contained, agent-driven **2D + targeted-3D video production folder** built on Remotion, React Three Fiber, Piper TTS, procedural soundscapes/underscore, and a 4-layer strict QA pipeline.

Because **`AGENTS.md`**, **`CLAUDE.md`**, and **`SKILL.md`** live directly inside this folder, any coding agent (Claude Code, Codex, Cursor, OpenClaw, Arena) opened in this folder automatically knows how to research, script, voice, animate, master audio, audit DOM collisions, and render a finished **1920x1080 30fps H.264 MP4 + SRT** end-to-end — **no prompt boilerplate required**.

---

## 1. Quick One-Time Setup

```bash
cd universal-documentary-skill
bash ./setup.sh
```

*(Installs `ffmpeg`, Chromium shared libs, `piper-tts`, `numpy`/`scipy`/`pillow`, `npm ci`, Remotion's headless browser, and default Piper voices. Add `--all-voices` to pre-cache all 6 voices.)*

---

## 2. How to Use It

1. Give this folder to your agent (or host it as a GitHub template repo and copy/clone per video).
2. Just ask naturally — for example:
   - *"Make a 45-second explainer on how DNS works."*
   - *"Create a 3-minute documentary on the 1906 San Francisco earthquake and render via GitHub Actions."*

The agent reads `AGENTS.md` / `SKILL.md`, resets starter scenes (`python3 scripts/new_project.py`), researches verified facts, writes custom `src/scenes/*.tsx` + `src/audio_plan.json`, runs pre-flight QA, and either renders directly in the local/sandbox environment (`<= 60s`) or pushes to GitHub so `.github/workflows/render-video.yml` runs parallel multi-runner rendering and outputs `video-deliverables` (`final_video.mp4`, `subtitles.srt`, `qa_report.json`, `storyboard_contact_sheet*.png`).

---

## 3. Folder Structure

- `.github/workflows/render-video.yml` — 3-stage parallel GitHub Actions render farm (`prepare` -> matrix `render` -> `finalize`).
- `AGENTS.md` / `CLAUDE.md` — Automatic agent entry points so no custom prompt template is needed.
- `SKILL.md` — Complete format, visual-craft, 2D/3D API, voice/sound design, and strict QA rules.
- `setup.sh` — Idempotent environment bootstrapper.
- `scripts/` — `new_project.py`, `audit_plan.py`, `generate_audio_and_sfx.py`, `audit_layout.cjs`, `build_video.py`, `audit_render.py`.
- `src/` — Clean modular toolkit + neutral 2-beat starter (`Beat01_Starter2D.tsx`, `Beat02_Starter3D.tsx`).
- `public/fonts/` — Local `LiberationSerif` and `TechMono` `.ttf` fonts (plus 4 embedded display faces in `src/fonts.ts`).
- `examples/` — Reference productions (`voyager_demo/` and `caesar_demo/`).
