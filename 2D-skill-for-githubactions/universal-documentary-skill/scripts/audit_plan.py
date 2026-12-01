#!/usr/bin/env python3
"""
Pre-Render Script, Pacing, Narrative & Visual-Diversity Linter (--auto-pace, --strict).
Synthesizes Piper VO into a shared deterministic cache (VO_CACHE_DIR) so generate_audio_and_sfx.py
reuses the exact same WAV files with 0.000s duration drift.
"""
import argparse, hashlib, json, math, os, re, subprocess, sys, wave
import numpy as np
from piper.voice import PiperVoice
from piper.config import SynthesisConfig

SR = 44100
VO_DIR = os.environ.get("PIPER_VOICES_DIR", os.path.expanduser("~/.cache/doc-video-engine/voices"))
VO_CACHE_DIR = os.environ.get("PIPER_CACHE_DIR", os.path.expanduser("~/.cache/doc-video-engine/vo_cache"))

VOICE_REGISTRY = {
    "ryan": "en_US-ryan-medium",
    "lessac": "en_US-lessac-medium",
    "joe": "en_US-joe-medium",
    "amy": "en_US-amy-medium",
    "alan": "en_GB-alan-medium",
    "jenny": "en_GB-jenny_dioco-medium",
}

def load_voices_for_plan(plan=None):
    os.makedirs(VO_DIR, exist_ok=True)
    needed = {"ryan", "lessac"}
    if plan:
        for b in plan.get("beats", []):
            if b.get("words") and not b.get("externalVoiceWav"):
                needed.add(b.get("voice", "ryan"))
    voices = {}
    for key in sorted(needed):
        model = VOICE_REGISTRY.get(key, key)
        onnx_path = os.path.join(VO_DIR, f"{model}.onnx")
        if not os.path.exists(onnx_path) and key in VOICE_REGISTRY:
            print(f"Downloading Piper voice '{key}' ({model}) into {VO_DIR}...")
            subprocess.run(["python3", "-m", "piper.download_voices", "--download-dir", VO_DIR, model], check=False)
        if os.path.exists(onnx_path):
            voices[key] = PiperVoice.load(onnx_path)
    return voices

AI_SLOP_PATTERNS = [
    r"\bin this video\b",
    r"\blet'?s dive\b",
    r"\bwelcome back\b",
    r"\bas you can see\b",
    r"\bit is important to note\b",
    r"\bin conclusion\b",
    r"\bmoreover\b",
    r"\bfurthermore\b",
    r"\bdelve into\b",
    r"\bgame[- ]changer\b",
]

def count_syllables(word):
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    groups = re.findall(r"[aeiouy]{1,2}", w)
    return max(1, len(groups))

def measure_wav_sec(path):
    with wave.open(path, "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())

def cache_key(voice_key, text, length_scale):
    sig = f"v2|{voice_key}|{length_scale:.3f}|{text.strip()}"
    return hashlib.sha256(sig.encode("utf-8")).hexdigest()[:24]

def get_or_synth_piper_wav(voices, voice_key, text, length_scale=1.02):
    os.makedirs(VO_CACHE_DIR, exist_ok=True)
    resolved_key = voice_key if voice_key in voices else next(iter(voices.keys()))
    wav_path = os.path.join(VO_CACHE_DIR, f"{cache_key(resolved_key, text, length_scale)}.wav")
    if os.path.exists(wav_path):
        return measure_wav_sec(wav_path), wav_path

    voice = voices[resolved_key]
    tmp = os.path.join(VO_CACHE_DIR, f"_raw_{os.getpid()}.wav")
    with wave.open(tmp, "wb") as wf:
        voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=length_scale))
    with wave.open(tmp, "rb") as wf:
        sr = wf.getframerate()
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if os.path.exists(tmp):
        os.remove(tmp)

    nz = np.where(np.abs(pcm) > 0.012)[0]
    if len(nz) > 0:
        pad = int(0.028 * sr)
        pcm = pcm[max(0, nz[0] - pad) : min(len(pcm), nz[-1] + pad)]
    if sr != SR:
        n_dst = int(len(pcm) * SR / sr)
        pcm = np.interp(np.linspace(0, 1, n_dst), np.linspace(0, 1, len(pcm)), pcm).astype(np.float32)
    pk = np.max(np.abs(pcm)) + 1e-6
    pcm = (pcm / pk) * 0.84
    n_fade = min(int(0.01 * SR), len(pcm) // 4)
    if n_fade > 1:
        pcm[:n_fade] *= np.linspace(0, 1, n_fade, dtype=np.float32)
        pcm[-n_fade:] *= np.linspace(1, 0, n_fade, dtype=np.float32)

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(pcm, -0.99, 0.99) * 32767).astype(np.int16).tobytes())
    return len(pcm) / float(SR), wav_path

def auto_pace_plan(plan, voices):
    fps = plan.get("fps", 30)
    beats = plan["beats"]
    changed = False
    cursor = 0
    for b in beats:
        bid = b["id"]
        old_from = b["fromFrame"]
        old_df = b["durationFrames"]
        words_str = (b.get("words") or "").strip()
        offset_sec = float(b.get("speechOffsetSec", 0.05))
        min_df = 42 if b.get("isCard") else (54 if b.get("is3D") else 30)

        new_df = old_df
        if words_str:
            vo_natural = None
            if b.get("externalVoiceWav") and os.path.exists(b["externalVoiceWav"]):
                vo_natural = measure_wav_sec(b["externalVoiceWav"])
            elif voices:
                vkey = b.get("voice", "ryan")
                vo_natural, _ = get_or_synth_piper_wav(voices, vkey, words_str, 1.02)

            if vo_natural is not None:
                needed_sec = offset_sec + vo_natural + 0.25
                needed_df = max(min_df, int(math.ceil(needed_sec * fps)))
                if old_df < needed_df:
                    new_df = needed_df
                    print(f"AUTO-PACE [{bid}]: extended {old_df}f ({old_df/fps:.2f}s) -> {new_df}f ({new_df/fps:.2f}s) for breath room")
                elif (old_df / float(fps)) - (offset_sec + vo_natural) > 1.25 and not b.get("allowPause"):
                    new_df = max(min_df, int(math.ceil((offset_sec + vo_natural + 0.35) * fps)))
                    print(f"AUTO-PACE [{bid}]: trimmed dead tail {old_df}f -> {new_df}f")

        if new_df < min_df:
            new_df = min_df
        if new_df != old_df or old_from != cursor:
            changed = True
        b["fromFrame"] = cursor
        b["durationFrames"] = new_df
        cursor += new_df
    return changed

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plan_path", nargs="?", default="src/audio_plan.json")
    ap.add_argument("--auto-pace", action="store_true", help="Automatically repair non-contiguous frames, tight breathing margins, and dead tails")
    ap.add_argument("--strict", action="store_true", help="Exit non-zero on ANY warning or error")
    args = ap.parse_args()

    with open(args.plan_path) as f:
        plan = json.load(f)

    voices = load_voices_for_plan(plan)
    if args.auto_pace:
        if auto_pace_plan(plan, voices):
            with open(args.plan_path, "w") as f:
                json.dump(plan, f, indent=2)
                f.write("\n")
            print(f"AUTO-PACE: updated {args.plan_path}")

    fps = plan.get("fps", 30)
    beats = plan["beats"]

    errors = []
    warnings = []
    notes = []

    expected = 0
    total_words = 0
    total_frames = 0
    prev_first_two = None
    prev_framing = None
    prev_mode = None
    same_dur_run = 0
    prev_dur = None

    if not plan.get("sources"):
        notes.append("No 'sources' URLs listed in audio_plan.json (recommended for factual verification traceability).")

    for b in beats:
        bid = b["id"]
        df = b["durationFrames"]
        dur = df / float(fps)
        total_frames += df

        if b["fromFrame"] != expected:
            errors.append(f"[{bid}] Non-contiguous fromFrame={b['fromFrame']} (expected {expected})")
        expected = b["fromFrame"] + df

        if b.get("isCard") and df < 42:
            errors.append(f"[{bid}] Black card duration {df}f < 42f (1.4s minimum)")
        if b.get("is3D") and dur < 1.8:
            warnings.append(f"[{bid}] 3D beat duration {dur:.2f}s < 1.8s — 3D spatial moves need >= 1.8s to read cleanly")
        if dur > 6.8 and not b.get("allowLongBeat"):
            warnings.append(f"[{bid}] Beat duration {dur:.2f}s > 6.8s — consider splitting or adding sub-beat pacing cues")

        if prev_dur is not None and abs(dur - prev_dur) < 0.12:
            same_dur_run += 1
            if same_dur_run >= 2:
                warnings.append(f"[{bid}] 3+ consecutive beats have nearly identical duration (~{dur:.2f}s) — vary cut cadence!")
        else:
            same_dur_run = 0
        prev_dur = dur

        framing = b.get("framing")
        vmode = b.get("visualMode")
        if framing and prev_framing == framing:
            warnings.append(f"[{bid}] Shares framing='{framing}' with immediately preceding beat — vary composition!")
        if vmode and prev_mode == vmode and len(beats) > 2:
            notes.append(f"[{bid}] Adjacent beat shares visualMode='{vmode}' (ensure framing/camera differs).")
        prev_framing = framing
        prev_mode = vmode

        words_str = (b.get("words") or "").strip()
        words = words_str.split()
        total_words += len(words)

        if not words_str:
            if not b.get("allowSilence") and dur > 1.8:
                warnings.append(f"[{bid}] Silent beat ({dur:.2f}s) missing allowSilence=true flag")
            continue

        for pat in AI_SLOP_PATTERNS:
            if re.search(pat, words_str, re.I):
                warnings.append(f"[{bid}] Script uses generic filler phrase matching /{pat}/: '{words_str}'")
        if len(words) > 22:
            warnings.append(f"[{bid}] Script line has {len(words)} words (>22) — break into tighter spoken beats")

        first_two = " ".join(w.lower().strip(".,!?;:") for w in words[:2])
        if prev_first_two and first_two == prev_first_two:
            warnings.append(f"[{bid}] Repetitive beat opener '{first_two}' matches previous beat")
        prev_first_two = first_two

        offset_sec = float(b.get("speechOffsetSec", 0.05))
        vo_dur = None
        ls_used = 1.02
        if b.get("externalVoiceWav") and os.path.exists(b["externalVoiceWav"]):
            vo_dur = measure_wav_sec(b["externalVoiceWav"])
        elif voices:
            vkey = b.get("voice", "ryan")
            vo_dur, _ = get_or_synth_piper_wav(voices, vkey, words_str, ls_used)
            avail = max(0.35, dur - offset_sec - 0.14)
            if vo_dur > avail:
                ls_used = max(0.72, ls_used * (avail / vo_dur) * 0.96)
                vo_dur, _ = get_or_synth_piper_wav(voices, vkey, words_str, ls_used)

        if vo_dur is not None:
            end_time = offset_sec + vo_dur
            tail_pause = dur - end_time
            wpm = (len(words) / max(0.25, vo_dur)) * 60.0
            syl_per_sec = sum(count_syllables(w) for w in words) / max(0.25, vo_dur)

            if tail_pause < 0.0:
                errors.append(f"[{bid}] VO ({end_time:.2f}s) overflows beat slot ({dur:.2f}s)!")
            elif tail_pause < 0.14:
                warnings.append(f"[{bid}] Tight breath margin ({tail_pause:.2f}s tail pause; target >= 0.15s)")
            elif tail_pause > 1.25 and not b.get("allowPause"):
                warnings.append(f"[{bid}] Long trailing dead air ({tail_pause:.2f}s after VO ends)")

            if ls_used < 0.78:
                warnings.append(f"[{bid}] Piper compressed to length_scale={ls_used:.2f} (<0.78 sounds rushed) — trim words or extend beat")
            if wpm > 220 or syl_per_sec > 6.2:
                warnings.append(f"[{bid}] Fast speaking rate ({wpm:.0f} WPM, {syl_per_sec:.1f} syl/s)")
            elif wpm < 105 and len(words) >= 4:
                warnings.append(f"[{bid}] Slow speaking rate ({wpm:.0f} WPM)")

            print(
                f"PLAN {bid:15s} | {dur:4.2f}s | VO {vo_dur:4.2f}s @ +{offset_sec:.2f}s "
                f"| tail {tail_pause:4.2f}s | {wpm:3.0f} WPM | ls={ls_used:.2f} | {words_str}"
            )

    total_sec = total_frames / float(fps)
    avg_wpm = (total_words / max(0.5, total_sec)) * 60.0
    print(f"\nScript & Pacing Summary: {len(beats)} beats | {total_sec:.2f}s ({total_frames}f) | {total_words} words ({avg_wpm:.0f} overall WPM)")
    for n in notes:
        print(f"  NOTE: {n}")
    for w in warnings:
        print(f"  WARNING: {w}")
    for e in errors:
        print(f"  ERROR: {e}")

    os.makedirs("deliverables", exist_ok=True)
    with open("deliverables/plan_audit.json", "w") as f:
        json.dump({
            "totalSec": round(total_sec, 3),
            "totalFrames": total_frames,
            "totalWords": total_words,
            "overallWpm": round(avg_wpm, 1),
            "errors": errors,
            "warnings": warnings,
            "notes": notes,
        }, f, indent=2)

    if errors or (args.strict and warnings):
        sys.exit(1)

if __name__ == "__main__":
    main()
