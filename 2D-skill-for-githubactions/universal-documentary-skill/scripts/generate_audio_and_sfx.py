#!/usr/bin/env python3
"""
Universal Studio-Grade Audio + Stereo SFX + Sidechain Ducking + Smoothed Lip-Sync Pipeline.
Features:
- 6-voice Piper TTS cast with deterministic VO_CACHE_DIR reuse (0.000s drift vs audit_plan.py) OR external WAVs
- Universal procedural SFX primitives + telemetry_ping / radar_sweep / lock_chord + "custom_wav" + stereo panning ("pan": -1..1)
- Contiguous ambientBed + procedural musical underscore merging with smooth 0.42s crossfades & ~6 dB sidechain ducking
- Automatic EBU R128 linear gain normalization (-14.2 LUFS) + soft-knee peak limiting (-1.2 dBFS)
- Attack/release smoothed dry-voice RMS loudness curve in src/timings.json + deliverables/subtitles.srt
"""
import hashlib, json, os, re, subprocess, sys, wave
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

def load_wav_mono(path):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        pcm = pcm.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        n_dst = int(len(pcm) * SR / sr)
        pcm = np.interp(np.linspace(0, 1, n_dst), np.linspace(0, 1, len(pcm)), pcm).astype(np.float32)
    return pcm

def load_voices(plan=None):
    os.makedirs(VO_DIR, exist_ok=True)
    needed = {"ryan", "lessac"}
    if plan:
        for b in plan.get("beats", []):
            if b.get("words") and not b.get("externalVoiceWav"):
                needed.add(b.get("voice", "ryan"))
    voices = {}
    for key in sorted(needed):
        model = VOICE_REGISTRY.get(key, key)
        p = os.path.join(VO_DIR, f"{model}.onnx")
        if not os.path.exists(p) and key in VOICE_REGISTRY:
            print(f"Downloading Piper voice '{key}' ({model}) into {VO_DIR}...")
            subprocess.run(["python3", "-m", "piper.download_voices", "--download-dir", VO_DIR, model], check=False)
        if os.path.exists(p):
            voices[key] = PiperVoice.load(p)
    return voices

def apply_micro_fade(arr, fade_sec=0.01):
    n = min(int(fade_sec * SR), len(arr) // 4)
    if n > 1:
        arr = arr.copy()
        arr[:n] *= np.linspace(0, 1, n, dtype=np.float32)
        arr[-n:] *= np.linspace(1, 0, n, dtype=np.float32)
    return arr

def cache_key(voice_key, text, length_scale):
    sig = f"v2|{voice_key}|{length_scale:.3f}|{text.strip()}"
    return hashlib.sha256(sig.encode("utf-8")).hexdigest()[:24]

def synth_piper_line(voices, voice_key, text, length_scale=1.02):
    os.makedirs(VO_CACHE_DIR, exist_ok=True)
    resolved_key = voice_key if voice_key in voices else next(iter(voices.keys()))
    wav_path = os.path.join(VO_CACHE_DIR, f"{cache_key(resolved_key, text, length_scale)}.wav")
    if os.path.exists(wav_path):
        return load_wav_mono(wav_path)

    voice = voices[resolved_key]
    tmp = os.path.join(VO_CACHE_DIR, f"_tmp_{os.getpid()}.wav")
    with wave.open(tmp, "wb") as wf:
        voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=length_scale))
    pcm = load_wav_mono(tmp)
    if os.path.exists(tmp):
        os.remove(tmp)

    nz = np.where(np.abs(pcm) > 0.012)[0]
    if len(nz) > 0:
        pad = int(0.028 * SR)
        pcm = pcm[max(0, nz[0] - pad) : min(len(pcm), nz[-1] + pad)]
    pk = np.max(np.abs(pcm)) + 1e-6
    pcm = apply_micro_fade((pcm / pk) * 0.84)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(pcm, -0.99, 0.99) * 32767).astype(np.int16).tobytes())
    return pcm

def make_sfx(cue, rng):
    kind = cue["kind"]
    gain = float(cue.get("gain", 1.0))
    if kind == "custom_wav" and cue.get("wavPath") and os.path.exists(cue["wavPath"]):
        arr = load_wav_mono(cue["wavPath"])
        pk = np.max(np.abs(arr)) + 1e-6
        return apply_micro_fade((arr / pk) * 0.16 * gain)
    if kind == "whoosh":
        n = int(0.28 * SR)
        t = np.linspace(0, 1, n)
        noise = rng.normal(0, 1, n).astype(np.float32)
        return np.convolve(noise, np.ones(16) / 16, mode="same") * (np.sin(np.pi * t) ** 1.6) * 0.14 * gain
    if kind in ("click", "typewriter"):
        n = int(0.018 * SR)
        t = np.linspace(0, 1, n)
        freq = 1400 if kind == "click" else 1900
        return (np.sin(2 * np.pi * freq * t * 0.018) * np.exp(-t * 14)).astype(np.float32) * 0.10 * gain
    if kind == "ui_pop":
        n = int(0.075 * SR)
        t = np.linspace(0, 0.075, n)
        freq = 520 + 780 * (t / 0.075)
        return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 34)).astype(np.float32) * 0.13 * gain
    if kind == "telemetry_ping":
        n = int(0.26 * SR)
        t = np.linspace(0, 0.26, n)
        sig = (0.7 * np.sin(2 * np.pi * 1760 * t) + 0.3 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 14)
        return apply_micro_fade(sig.astype(np.float32) * 0.12 * gain, 0.005)
    if kind == "radar_sweep":
        n = int(0.55 * SR)
        t = np.linspace(0, 0.55, n)
        freq = 280 + 960 * (t / 0.55)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.sin(np.pi * t / 0.55) ** 1.2
        return sig.astype(np.float32) * 0.11 * gain
    if kind == "lock_chord":
        n = int(0.75 * SR)
        t = np.linspace(0, 0.75, n)
        chord = (
            0.45 * np.sin(2 * np.pi * 523.25 * t)
            + 0.35 * np.sin(2 * np.pi * 783.99 * t)
            + 0.25 * np.sin(2 * np.pi * 1046.5 * t)
        ) * np.exp(-t * 4.2)
        return apply_micro_fade(chord.astype(np.float32) * 0.14 * gain, 0.008)
    if kind == "thud":
        n = int(0.16 * SR)
        t = np.linspace(0, 0.16, n)
        freq = 115 * np.exp(-t * 14) + 42
        return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 22)).astype(np.float32) * 0.16 * gain
    if kind == "sub_drop":
        n = int(0.65 * SR)
        t = np.linspace(0, 0.65, n)
        freq = 104 * np.exp(-t * 4.0) + 32
        return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 4.0)).astype(np.float32) * 0.19 * gain
    if kind == "riser":
        n = int(0.85 * SR)
        t = np.linspace(0, 0.85, n)
        noise = rng.normal(0, 1, n).astype(np.float32)
        env = (t / 0.85) ** 2.0
        tone = np.sin(2 * np.pi * np.cumsum(160 + 780 * (t / 0.85) ** 2) / SR) * 0.38
        return (np.convolve(noise, np.ones(10) / 10, mode="same") * 0.62 + tone) * env * 0.12 * gain
    if kind == "chime":
        n = int(0.60 * SR)
        t = np.linspace(0, 0.60, n)
        return ((0.6 * np.sin(2 * np.pi * 880 * t) + 0.4 * np.sin(2 * np.pi * 1320 * t)) * np.exp(-t * 5.8)).astype(np.float32) * 0.12 * gain
    if kind == "metallic_ring":
        n = int(0.55 * SR)
        t = np.linspace(0, 0.55, n)
        return ((0.5 * np.sin(2 * np.pi * 1680 * t) + 0.3 * np.sin(2 * np.pi * 2520 * t)) * np.exp(-t * 8.0)).astype(np.float32) * 0.09 * gain
    if kind == "water_splash":
        n = int(0.32 * SR)
        t = np.linspace(0, 1, n)
        noise = rng.normal(0, 1, n).astype(np.float32)
        env = np.exp(-t * 4.5) * np.sin(np.pi * np.minimum(1, t * 4))
        return np.convolve(noise, np.ones(8) / 8, mode="same") * env * 0.16 * gain
    if kind == "paper_flip":
        n = int(0.18 * SR)
        t = np.linspace(0, 1, n)
        noise = rng.normal(0, 1, n).astype(np.float32)
        return (noise - np.convolve(noise, np.ones(6) / 6, mode="same")) * (np.sin(np.pi * t) ** 2) * 0.12 * gain
    return np.zeros(0, dtype=np.float32)

def synth_bed_segment(kind, n_samples, t_offset, rng):
    if kind == "none":
        z = np.zeros(n_samples, dtype=np.float32)
        return z, z
    t = (np.arange(n_samples, dtype=np.float32) / SR) + t_offset
    nL = rng.normal(0, 1, n_samples).astype(np.float32)
    nR = rng.normal(0, 1, n_samples).astype(np.float32)
    sL = np.convolve(nL, np.ones(72) / 72, mode="same")
    sR = np.convolve(nR, np.ones(72) / 72, mode="same")
    bedL, bedR = sL * 0.030, sR * 0.030

    if kind == "fire_crackle":
        for ch_arr in (bedL, bedR):
            pops = (rng.random(n_samples) < 0.0007).astype(np.float32)
            ch_arr += np.convolve(pops * rng.uniform(0.4, 1.0, n_samples), np.exp(-np.arange(180) / 25.0), mode="same").astype(np.float32) * 0.055
    elif kind == "water_flow":
        mod = (0.7 + 0.3 * np.sin(2 * np.pi * 0.28 * t)) * 0.042
        bedL = np.convolve(nL, np.ones(28) / 28, mode="same") * mod
        bedR = np.convolve(nR, np.ones(28) / 28, mode="same") * mod
    elif kind == "wind_open":
        mod = (0.55 + 0.45 * np.sin(2 * np.pi * 0.18 * t)) * 0.042
        bedL = np.convolve(nL, np.ones(48) / 48, mode="same") * mod
        bedR = np.convolve(nR, np.ones(48) / 48, mode="same") * mod
    elif kind == "city_rain":
        bedL = np.convolve(nL, np.ones(18) / 18, mode="same") * 0.036
        bedR = np.convolve(nR, np.ones(18) / 18, mode="same") * 0.036
    elif kind == "crowd_murmur":
        mod = (0.65 + 0.35 * np.sin(2 * np.pi * 0.45 * t)) * 0.045
        bedL, bedR = sL * mod, sR * mod
    elif kind == "electronic_hum":
        padL = np.sin(2 * np.pi * 55.0 * t) * 0.015 + np.sin(2 * np.pi * 110.2 * t) * 0.008 + np.sin(2 * np.pi * 220.4 * t) * 0.003
        padR = np.sin(2 * np.pi * 55.0 * t) * 0.015 + np.sin(2 * np.pi * 109.8 * t) * 0.008 + np.sin(2 * np.pi * 219.6 * t) * 0.003
        bedL = sL * 0.016 + padL
        bedR = sR * 0.016 + padR
    return bedL.astype(np.float32), bedR.astype(np.float32)

def synth_underscore_segment(kind, n_samples, t_offset):
    if not kind or kind == "none":
        z = np.zeros(n_samples, dtype=np.float32)
        return z, z
    t = (np.arange(n_samples, dtype=np.float32) / SR) + t_offset
    if kind == "tension_pulse":
        beat_phase = (t * (76.0 / 60.0)) % 1.0
        env = np.exp(-beat_phase * 5.2) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.12 * t))
        uL = (np.sin(2 * np.pi * 73.42 * t) * 0.024 + np.sin(2 * np.pi * 146.83 * t) * 0.010) * env
        uR = (np.sin(2 * np.pi * 73.42 * t) * 0.024 + np.sin(2 * np.pi * 110.0 * t) * 0.009) * env
        return uL.astype(np.float32), uR.astype(np.float32)
    if kind == "wonder_pad":
        sw = 0.72 + 0.28 * np.sin(2 * np.pi * 0.15 * t)
        uL = (np.sin(2 * np.pi * 130.81 * t) * 0.016 + np.sin(2 * np.pi * 196.0 * t) * 0.011 + np.sin(2 * np.pi * 293.66 * t) * 0.006) * sw
        uR = (np.sin(2 * np.pi * 130.81 * t) * 0.016 + np.sin(2 * np.pi * 196.3 * t) * 0.011 + np.sin(2 * np.pi * 294.1 * t) * 0.006) * sw
        return uL.astype(np.float32), uR.astype(np.float32)
    if kind == "investigative_pluck":
        step = (t * 3.6).astype(np.int32)
        notes = np.array([146.83, 174.61, 220.0, 196.0], dtype=np.float32)
        freq = notes[step % 4]
        local_t = (t * 3.6) % 1.0
        env = np.exp(-local_t * 6.5) * 0.018
        uL = np.sin(2 * np.pi * freq * t) * env * (0.85 + 0.15 * (step % 2 == 0))
        uR = np.sin(2 * np.pi * freq * t) * env * (0.85 + 0.15 * (step % 2 == 1))
        return uL.astype(np.float32), uR.astype(np.float32)
    if kind == "driving_tech":
        step = (t * 4.0).astype(np.int32)
        notes = np.array([110.0, 110.0, 164.81, 146.83], dtype=np.float32)
        freq = notes[step % 4]
        local_t = (t * 4.0) % 1.0
        env = np.exp(-local_t * 8.0) * 0.019
        uL = (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)) * env
        uR = (np.sin(2 * np.pi * (freq * 1.002) * t) + 0.25 * np.sin(4 * np.pi * freq * t)) * env
        return uL.astype(np.float32), uR.astype(np.float32)
    z = np.zeros(n_samples, dtype=np.float32)
    return z, z

def make_stereo_ambient_bed(plan, total_samples, rng):
    if plan.get("ambientWavPath") and os.path.exists(plan["ambientWavPath"]):
        arr = load_wav_mono(plan["ambientWavPath"])
        if len(arr) < total_samples:
            arr = np.tile(arr, int(np.ceil(total_samples / len(arr))))
        arr = arr[:total_samples]
        pk = np.max(np.abs(arr)) + 1e-6
        mono = (arr / pk) * 0.11
        return mono, np.roll(mono, int(0.011 * SR))

    fps = plan.get("fps", 30)
    beats = plan.get("beats", [])
    default_bed = plan.get("ambientBed", "room_tone")
    default_score = plan.get("underscore", "none")

    # Merge contiguous beats sharing identical (ambientBed, underscore) so steady scenes never dip at cuts
    runs = []
    for b in beats:
        b_kind = b.get("ambientBed", default_bed)
        u_kind = b.get("underscore", default_score)
        f0 = b["fromFrame"]
        f1 = f0 + b["durationFrames"]
        if runs and runs[-1]["bed"] == b_kind and runs[-1]["score"] == u_kind and runs[-1]["f1"] == f0:
            runs[-1]["f1"] = f1
        else:
            runs.append({"f0": f0, "f1": f1, "bed": b_kind, "score": u_kind})

    bedL = np.zeros(total_samples, dtype=np.float32)
    bedR = np.zeros(total_samples, dtype=np.float32)
    xfade = int(0.42 * SR)

    for r in runs:
        s0 = max(0, int((r["f0"] / fps) * SR) - xfade // 2)
        s1 = min(total_samples, int((r["f1"] / fps) * SR) + xfade // 2)
        n = s1 - s0
        if n <= 0:
            continue
        segL, segR = synth_bed_segment(r["bed"], n, s0 / SR, rng)
        uL, uR = synth_underscore_segment(r["score"], n, s0 / SR)
        segL += uL
        segR += uR

        w = np.ones(n, dtype=np.float32)
        fl = min(xfade, n // 3)
        if fl > 1:
            ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fl, dtype=np.float32))
            if s0 > 0:
                w[:fl] *= ramp
            if s1 < total_samples:
                w[-fl:] *= ramp[::-1]
        bedL[s0:s1] += segL * w
        bedR[s0:s1] += segR * w

    fade = min(int(0.30 * SR), total_samples // 4)
    if fade > 0:
        ramp = np.linspace(0, 1, fade, dtype=np.float32)
        bedL[:fade] *= ramp
        bedR[:fade] *= ramp
        bedL[-fade:] *= ramp[::-1]
        bedR[-fade:] *= ramp[::-1]
    return bedL.astype(np.float32), bedR.astype(np.float32)

def soft_limit(x, threshold=0.78, ceiling=0.88):
    above = np.abs(x) > threshold
    out = x.copy()
    if np.any(above):
        sign = np.sign(x[above])
        excess = np.abs(x[above]) - threshold
        out[above] = sign * (threshold + (ceiling - threshold) * np.tanh(excess / (ceiling - threshold)))
    return np.clip(out, -ceiling, ceiling)

def main(plan_path="src/audio_plan.json"):
    with open(plan_path) as f:
        plan = json.load(f)

    fps = plan.get("fps", 30)
    beats = plan["beats"]
    total_frames = max(b["fromFrame"] + b["durationFrames"] for b in beats)
    total_sec = total_frames / fps
    total_samples = int(round(total_sec * SR))

    expected = 0
    for b in beats:
        assert b["fromFrame"] == expected, f"Non-contiguous beat {b['id']}: got {b['fromFrame']}, expected {expected}"
        expected = b["fromFrame"] + b["durationFrames"]
        if b.get("isCard"):
            assert b["durationFrames"] >= 42, f"Black card {b['id']} duration {b['durationFrames']} < 42f (1.4s)"

    voices = load_voices(plan)
    dry_vo = np.zeros(total_samples, dtype=np.float32)
    sfx_L = np.zeros(total_samples, dtype=np.float32)
    sfx_R = np.zeros(total_samples, dtype=np.float32)
    rng = np.random.default_rng(42)
    beat_timings = []

    for b in beats:
        t0 = b["fromFrame"] / fps
        t1 = (b["fromFrame"] + b["durationFrames"]) / fps
        slot_dur = t1 - t0
        offset_sec = float(b.get("speechOffsetSec", 0.05))
        words = (b.get("words") or "").strip()

        if b.get("externalVoiceWav") and os.path.exists(b["externalVoiceWav"]):
            arr = load_wav_mono(b["externalVoiceWav"])
            pk = np.max(np.abs(arr)) + 1e-6
            arr = apply_micro_fade((arr / pk) * 0.84)
        elif words and voices:
            vkey = b.get("voice", "ryan")
            ls = 1.02
            arr = synth_piper_line(voices, vkey, words, ls)
            max_speech = max(0.35, slot_dur - offset_sec - 0.14)
            if len(arr) / SR > max_speech:
                ls = max(0.72, ls * (max_speech / (len(arr) / SR)) * 0.96)
                arr = synth_piper_line(voices, vkey, words, ls)
                if len(arr) / SR > slot_dur - offset_sec:
                    print(f"WARNING: {b['id']} VO ({len(arr)/SR:.2f}s) exceeds remaining slot ({slot_dur - offset_sec:.2f}s)!", file=sys.stderr)
        else:
            arr = None

        if arr is not None:
            s_idx = int((t0 + offset_sec) * SR)
            e_idx = min(total_samples, s_idx + len(arr))
            dry_vo[s_idx:e_idx] = arr[: e_idx - s_idx]
            beat_timings.append({
                "id": b["id"],
                "fromFrame": b["fromFrame"],
                "durationFrames": b["durationFrames"],
                "speech_start": round(t0 + offset_sec, 3),
                "speech_end": round(t0 + offset_sec + (e_idx - s_idx) / SR, 3),
                "slot_end": round(t1, 3),
                "words": words,
            })
            print(f"{b['id']:16s} | {t0:5.2f}s->{t1:5.2f}s | VO {(e_idx-s_idx)/SR:4.2f}s @+{offset_sec:.2f}s | {words}")

        for cue in b.get("sfxCues", []):
            sfx_arr = make_sfx(cue, rng)
            pan = max(-1.0, min(1.0, float(cue.get("pan", 0.0))))
            gL = np.sqrt(0.5 * (1.0 - pan))
            gR = np.sqrt(0.5 * (1.0 + pan))
            idx = int((t0 + cue.get("offsetSec", 0.0)) * SR)
            end = min(total_samples, idx + len(sfx_arr))
            if end > idx:
                seg = sfx_arr[: end - idx]
                sfx_L[idx:end] += seg * gL
                sfx_R[idx:end] += seg * gR

        if b.get("isCard") and not b.get("sfxCues"):
            td = b.get("typeDurationFrames", b["durationFrames"] - 8) / fps
            for k in range(0, int(td * 8)):
                c_arr = make_sfx({"kind": "typewriter"}, rng) * 0.55
                idx = int((t0 + k * 0.125) * SR)
                end = min(total_samples, idx + len(c_arr))
                if end > idx:
                    sfx_L[idx:end] += c_arr[: end - idx]
                    sfx_R[idx:end] += c_arr[: end - idx]

    bedL, bedR = make_stereo_ambient_bed(plan, total_samples, rng)
    vo_env = np.convolve((np.abs(dry_vo) > 0.025).astype(np.float32), np.ones(int(0.18 * SR)) / int(0.18 * SR), mode="same")
    duck_gain = 1.0 - 0.54 * np.clip(vo_env * 2.5, 0.0, 1.0)

    mixL = soft_limit(dry_vo + sfx_L + bedL * duck_gain)
    mixR = soft_limit(dry_vo + sfx_R + bedR * duck_gain)

    os.makedirs("public", exist_ok=True)
    os.makedirs(VO_CACHE_DIR, exist_ok=True)
    raw_wav = os.path.join(VO_CACHE_DIR, f"audio_mix_raw_{os.getpid()}.wav")
    stereo_raw = np.stack([mixL, mixR], axis=1)
    with wave.open(raw_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(stereo_raw, -0.99, 0.99) * 32767).astype(np.int16).tobytes())
    eb = subprocess.run(
        ["ffmpeg", "-i", raw_wav, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True
    )
    if os.path.exists(raw_wav):
        os.remove(raw_wav)
    eb_sum = (eb.stderr + "\n" + eb.stdout).split("Summary:")[-1]
    lufs_m = re.search(r"I:\s*(-?\d+\.\d+)\s*LUFS", eb_sum)
    if lufs_m:
        meas_lufs = float(lufs_m.group(1))
        if -35.0 < meas_lufs < -8.0:
            gain_db = max(-6.0, min(8.0, -14.2 - meas_lufs))
            lin_gain = 10.0 ** (gain_db / 20.0)
            mixL = soft_limit(mixL * lin_gain, threshold=0.76, ceiling=0.85)
            mixR = soft_limit(mixR * lin_gain, threshold=0.76, ceiling=0.85)
            print(f"Auto-mastering gain: {gain_db:+.2f} dB (measured {meas_lufs:.1f} LUFS -> target -14.2 LUFS)")

    active_mask = np.abs(dry_vo) > 0.02
    if np.any(active_mask):
        vo_rms = float(np.sqrt(np.mean(dry_vo[active_mask] ** 2)))
        bg_mono = 0.5 * ((sfx_L + bedL * duck_gain) + (sfx_R + bedR * duck_gain))
        bg_rms = float(np.sqrt(np.mean(bg_mono[active_mask] ** 2))) + 1e-8
        vo_dbfs = 20.0 * np.log10(vo_rms + 1e-8)
        bed_dbfs = 20.0 * np.log10(bg_rms)
        snr_db = vo_dbfs - bed_dbfs
    else:
        vo_dbfs, bed_dbfs, snr_db = -90.0, -90.0, 0.0

    stereo = np.stack([mixL, mixR], axis=1)
    clipped_samples = int(np.sum(np.abs(stereo) >= 0.98))
    pcm16 = (stereo * 32767).astype(np.int16)
    with wave.open("public/audio_mix.wav", "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())

    for bt in beat_timings:
        bt["speechStartFrame"] = int(round(bt["speech_start"] * fps))
        bt["speechEndFrame"] = int(round(bt["speech_end"] * fps))
        bt["speechStartLocalFrame"] = max(0, bt["speechStartFrame"] - bt["fromFrame"])
        bt["speechEndLocalFrame"] = max(0, bt["speechEndFrame"] - bt["fromFrame"])

    os.makedirs("deliverables", exist_ok=True)
    def fmt_srt(sec):
        ms = int(round((sec % 1) * 1000))
        s = int(sec)
        return f"{s // 3600:02d}:{(s % 3600) // 60:02d}:{s % 60:02d},{ms:03d}"
    with open("deliverables/subtitles.srt", "w") as sf:
        for idx, bt in enumerate(beat_timings, 1):
            if bt.get("words"):
                sf.write(f"{idx}\n{fmt_srt(bt['speech_start'])} --> {fmt_srt(bt['speech_end'])}\n{bt['words']}\n\n")

    spf = SR / fps
    raw_rms = []
    for f in range(total_frames):
        seg = dry_vo[int(f * spf) : int((f + 1) * spf)]
        raw_rms.append(float(np.sqrt(np.mean(seg**2))) if len(seg) > 0 else 0.0)
    mx = max(raw_rms) + 1e-6
    norm_rms = [min(1.0, r / (mx * 0.72)) for r in raw_rms]
    smoothed = []
    prev = 0.0
    for val in norm_rms:
        alpha = 0.65 if val > prev else 0.38
        prev = prev + alpha * (val - prev)
        smoothed.append(round(prev, 4))

    with open("src/timings.json", "w") as f:
        json.dump({
            "fps": fps,
            "durationSeconds": round(total_sec, 3),
            "totalFrames": total_frames,
            "audioMetrics": {
                "voActiveDbfs": round(vo_dbfs, 2),
                "bedSfxActiveDbfs": round(bed_dbfs, 2),
                "speechToBedSnrDb": round(snr_db, 2),
                "clippedSamples": clipped_samples,
            },
            "beats": beat_timings,
            "loudnessPerFrame": smoothed,
        }, f, indent=2)
    print(f"Built public/audio_mix.wav ({total_sec:.2f}s) | Speech SNR: {snr_db:+.1f} dB | Exported deliverables/subtitles.srt")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "src/audio_plan.json")
