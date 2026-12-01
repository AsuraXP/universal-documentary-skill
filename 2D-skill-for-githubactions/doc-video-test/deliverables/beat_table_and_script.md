# 10-Second Fast Documentary Test — Beat Sheet, Script & Fact Check

**Title:** Why Nvidia Ran On Panic  
**Duration:** 10.00 s (300 frames @ 30 fps, 1920x1080 H.264 MP4)  
**Pace:** Fast (6 shots, median shot 1.62 s, every hard cut placed on an `ffmpeg silencedetect` pause)  
**Audio:** Local neural TTS voiceover (`en_US-ryan-medium` + `en_US-lessac-medium` for skit co-founder) -> `public/voiceover.wav` + `src/timings.json` (loudness curve + speech timestamps)

---

## Script (with Production Markup)

```text
This is Jensen in a diner.
[CARD] Six hundred dollars total.
Three founders. Two hundred each.
- How long have we got?
- Thirty days.
[TITLE] Thirty-three years on the clock.
```

**Word count:** 24 words (+ 4-word Title card)  
**Verified Sources (checked this session):**
- Nvidia was incorporated on **April 5, 1993**, planned at a roadside **Denny's** diner in East San Jose with **$600** in starting capital (**$200** from each of the three founders: Jensen Huang, Chris Malachowsky, and Curtis Priem) [1][2].
- For **33 years**, Jensen Huang used the motto **"Our company is thirty days from going out of business"** [1][3].

---

## Visual Beat Table

| # | Time | Frames | Words | Shot Type | Set | Characters & Pose | Key Prop / Metaphor | On-Screen Text | Motion & Staged Build | Effect | Camera Angle & Path | Transition |
|---:|---|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00–1.70s | 0–51 | "This is Jensen in a diner." | Story scene (Frame 0 opening) | Denny's Diner Booth (4-layer elevation) | Jensen (3/4, facing right, pointing, neutral) | Glowing NV1 Microchip (`#8FD23F`) on booth table | In-world signs: `OPEN`, `DENNY'S DINER / COFFEE 95c` | Mouth synced to RMS loudness, breathing bob, pointing gesture | Dust motes in window light beam | Medium straight-on; continuous creepPunch `1.02->1.14`, X `0->-48` | Hard cut (silence 1.41–1.79s) |
| 2 | 1.70–3.20s | 51–96 | "Six hundred dollars total." | `[CARD]` Black text card | Pure `#000000` | none | none | Caveat white centered: `Six hundred dollars total.` | Voice-locked typing f0–34, holds 11 frames | none | Locked static | Hard cut (silence 2.94–3.34s) |
| 3 | 3.20–5.50s | 96–165 | "Three founders. Two hundred each." | Insert + Staged build | Blueprint Wall & Workbench | none | Three `$200` stacks + `$0->$600` check + NV1 chip | Damped pendulum tag `APR 1993`; in-world labels | Side-slide stacks from left (5f each) + 40f counter + chip ring f42 | none | Top-front insert; creep `1.00->1.09`, pan X `+30->-22` | Hard cut (silence 4.93–5.60s) |
| 4 | 5.50–6.75s | 165–203 | "How long have we got?" | Skit (Two-shot profile) | 1993 Startup Office (4-layer elevation) | Chris (side, right, talking, concerned); Jensen (side, left, deadpan) | NV1 chip on desk, `NO PLAN B` whiteboard, `MAY 1993 / 30 DAYS` calendar | In-world whiteboard & calendar | Chris mouth + arm gesture; Jensen blinks deadpan | none | Two-shot profile; locked with subtle drift (no zoom) | Hard cut on reply |
| 5 | 6.75–8.45s | 203–254 | "Thirty days." | Skit (Earned close-up + reaction hold) | 1993 Startup Office (blurred bg) | Jensen (3/4 close-up, head ~56% frame height, deadpan) | Off-frame NV1 green bounce glow | none | Mouth speaks f0–24, 27-frame (0.90s) deadpan reaction hold | none | Earned close-up; locked subtle drift | Hard cut (silence 7.56–8.54s) |
| 6 | 8.45–10.00s | 254–300 | "Thirty-three years on the clock." | `[TITLE]` over Live Hero Scene | Hero Plinth Gallery (moody dark + green tint) | Jensen (3/4, facing right, deadpan) | Glowing NV1 Hero Chip on velvet-roped museum plinth | `WHY NVIDIA / RAN ON / PANIC` (`#F4F1EA` + `#8FD23F`) | Lines appear 7f (0.23s) apart; continuous push | Radial halo + corner vignette | Medium hero reveal; creep `1.00->1.08` | End |

---

## Staging & Technical Verification

- **Resolution / Codec:** `1920x1080`, `30 fps`, H.264 MP4 + AAC audio (`duration: 10.005s`).
- **Character Clearances:**
  - Beat 1: Jensen (`x=760`) is `400 px` (`> 2.0` body widths) clear of booth (`x=1160`) and `590 px` clear of foreground coffee post (`x=170`).
  - Beat 4: Chris (`x=510`) and Jensen (`x=1410`) are `900 px` (`4.7` body widths) apart, and each sits `250 px` (`1.3` body widths) outside the desk edges (`760..1160`).
- **Scene Brightness & Vignette:** Mean scene brightness averages `87.6 / 255` (`107.2, 84.4, 87.9, 83.6, 78.8, 64.3`) with corner vignettes (`45%` clear to `36%`/`56%` dark corners).
- **Artifacts Generated:**
  - `out/nvidia_10s_test.mp4` — final rendered 10-second documentary test video
  - `out/character_sheet.png` — character & hero object sheet
  - `out/storyboard_contact_sheet.png` — start / middle / end stills for all 6 beats
  - `out/motion_strip_5fps.png` — 5-fps strip verifying smooth camera travel & builds
