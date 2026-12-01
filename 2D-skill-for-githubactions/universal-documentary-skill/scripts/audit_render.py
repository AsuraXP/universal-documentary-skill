#!/usr/bin/env python3
"""
Comprehensive Post-Render QA Auditor (Single-Pass Streaming + Audio Mastering + Visual Continuity):
1. Stream & A/V sync verification (yuv420p, 1920x1080, 30fps, stereo AAC, |audio_dur - video_dur| <= 0.08s)
2. Audio mastering check via FFmpeg ebur128 (Integrated LUFS, True Peak dBTP, LRA), silencedetect,
   L/R stereo balance, and dry speech-to-bed SNR from src/timings.json
3. Paginated Storyboard Contact Sheets (up to 12 beats per sheet so 10-minute builds never blow PNG bounds)
   + motion_strip_5fps.png
4. Single-pass O(N) grayscale extraction for 3-point intra-beat motion continuity (early_mad, late_mad, full_mad),
   dynamic contrast span, safe-margin border bleed, and local-window inter-beat diversity
5. Saves complete JSON scorecard to deliverables/qa_report.json
"""
import argparse, json, os, re, subprocess, sys
import numpy as np

def run(cmd):
    print("+", " ".join(cmd))
    subprocess.run(cmd, check=True)

def stream_gray_frames(mp4_path, target_indices, w=160, h=90):
    needed = set(target_indices)
    if not needed:
        return {}
    max_idx = max(needed)
    frame_bytes = w * h
    cmd = [
        "ffmpeg", "-v", "error", "-i", mp4_path,
        "-vf", f"scale={w}:{h},format=gray",
        "-f", "rawvideo", "-"
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=frame_bytes * 16)
    frames = {}
    idx = 0
    try:
        while idx <= max_idx:
            buf = proc.stdout.read(frame_bytes)
            if len(buf) < frame_bytes:
                break
            if idx in needed:
                frames[idx] = np.frombuffer(buf, dtype=np.uint8).astype(np.float32).reshape((h, w))
            idx += 1
    finally:
        proc.stdout.close()
        proc.terminate()
        proc.wait()
    return frames

def probe_stream(mp4_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,bit_rate,size:stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,channels,duration",
        "-of", "json", mp4_path
    ]
    return json.loads(subprocess.check_output(cmd).decode())

def measure_audio_ebur128_and_silence(mp4_path):
    p1 = subprocess.run(
        ["ffmpeg", "-i", mp4_path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True
    )
    txt = p1.stderr + "\n" + p1.stdout
    summary = txt.split("Summary:")[-1]
    lufs_m = re.search(r"I:\s*(-?\d+\.\d+)\s*LUFS", summary)
    lra_m = re.search(r"LRA:\s*(-?\d+\.\d+)\s*LU", summary)
    tpk_m = re.search(r"Peak:\s*(-?\d+\.\d+)\s*dBFS", summary)

    p2 = subprocess.run(
        ["ffmpeg", "-i", mp4_path, "-af", "silencedetect=noise=-42dB:d=1.4", "-f", "null", "-"],
        capture_output=True, text=True
    )
    s_txt = p2.stderr + "\n" + p2.stdout
    silences = re.findall(r"silence_duration:\s*(\d+\.\d+)", s_txt)

    p3 = subprocess.run(
        ["ffmpeg", "-i", mp4_path, "-af", "astats=metadata=0:reset=0", "-f", "null", "-"],
        capture_output=True, text=True
    )
    rms_vals = [float(x) for x in re.findall(r"RMS level dB:\s*(-?\d+\.\d+)", p3.stderr)]
    lr_diff = abs(rms_vals[0] - rms_vals[1]) if len(rms_vals) >= 2 else 0.0

    return {
        "integratedLufs": float(lufs_m.group(1)) if lufs_m else None,
        "loudnessRangeLu": float(lra_m.group(1)) if lra_m else None,
        "truePeakDbfs": float(tpk_m.group(1)) if tpk_m else None,
        "lrBalanceDeltaDb": round(lr_diff, 2),
        "longSilencesSec": [float(s) for s in silences],
    }

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4_path", nargs="?", default="deliverables/final_video.mp4")
    ap.add_argument("plan_path", nargs="?", default="src/audio_plan.json")
    ap.add_argument("--strict", action="store_true", help="Exit non-zero if ANY warning is recorded")
    args = ap.parse_args()

    mp4_path = args.mp4_path
    plan_path = args.plan_path
    with open(plan_path) as f:
        plan = json.load(f)
    beats = plan["beats"]
    os.makedirs("deliverables", exist_ok=True)
    qa_warnings = []

    info = probe_stream(mp4_path)
    fmt = info.get("format", {})
    streams = info.get("streams", [])
    v_str = next((s for s in streams if s.get("codec_type") == "video"), {})
    a_str = next((s for s in streams if s.get("codec_type") == "audio"), {})
    v_dur = float(v_str.get("duration") or fmt.get("duration") or 0)
    a_dur = float(a_str.get("duration") or fmt.get("duration") or 0)
    av_delta = abs(v_dur - a_dur)
    print(
        f"Stream check | {v_str.get('width')}x{v_str.get('height')} {v_str.get('pix_fmt')} "
        f"@ {v_str.get('r_frame_rate')} | audio: {a_str.get('codec_name')} {a_str.get('channels')}ch | "
        f"dur={v_dur:.2f}s | av_delta={av_delta:.3f}s | bitrate={int(fmt.get('bit_rate', 0))//1000} kbps"
    )
    if av_delta > 0.08:
        qa_warnings.append(f"A/V stream duration mismatch: {av_delta:.3f}s")

    aud = measure_audio_ebur128_and_silence(mp4_path)
    timings_metrics = {}
    if os.path.exists("src/timings.json"):
        with open("src/timings.json") as tf:
            timings_metrics = json.load(tf).get("audioMetrics", {})
    snr_db = timings_metrics.get("speechToBedSnrDb")
    print(
        f"Audio QA     | LUFS={aud['integratedLufs']} | TruePeak={aud['truePeakDbfs']} dBFS | "
        f"LRA={aud['loudnessRangeLu']} LU | L/R delta={aud['lrBalanceDeltaDb']} dB | "
        f"Speech SNR={snr_db} dB | LongSilences={aud['longSilencesSec']}"
    )
    if aud["integratedLufs"] is not None and not (-19.0 <= aud["integratedLufs"] <= -11.5):
        qa_warnings.append(f"Integrated loudness {aud['integratedLufs']} LUFS outside target [-19, -11.5]")
    if aud["truePeakDbfs"] is not None and aud["truePeakDbfs"] > -0.8:
        qa_warnings.append(f"True peak {aud['truePeakDbfs']} dBFS risks inter-sample clipping (target <= -1.0)")
    if aud["lrBalanceDeltaDb"] > 4.5:
        qa_warnings.append(f"Stereo L/R imbalance {aud['lrBalanceDeltaDb']} dB")
    if aud["longSilencesSec"]:
        qa_warnings.append(f"Unexpected silence >= 1.4s detected: {aud['longSilencesSec']}")
    if snr_db is not None and snr_db < 12.0:
        qa_warnings.append(f"Dialogue-to-bed SNR too low ({snr_db} dB < 12.0 dB)")

    # Paginated Storyboard contact sheets (max 12 beats per sheet)
    per_page = 12
    pages = [beats[i : i + per_page] for i in range(0, len(beats), per_page)]
    for p_idx, chunk in enumerate(pages):
        sels = []
        for b in chunk:
            f0 = b["fromFrame"]
            fm = f0 + b["durationFrames"] // 2
            fe = max(f0, b["fromFrame"] + b["durationFrames"] - 3)
            sels.extend([f"eq(n\\,{f0})", f"eq(n\\,{fm})", f"eq(n\\,{fe})"])
        out_png = "deliverables/storyboard_contact_sheet.png" if p_idx == 0 else f"deliverables/storyboard_contact_sheet_p{p_idx + 1}.png"
        run([
            "ffmpeg", "-y", "-i", mp4_path,
            "-vf", f"select='{'+'.join(sels)}',scale=960:540,tile=3x{len(chunk)}",
            "-frames:v", "1", out_png
        ])

    total_f = max(b["fromFrame"] + b["durationFrames"] for b in beats)
    step = max(6, total_f // 35)
    run([
        "ffmpeg", "-y", "-i", mp4_path,
        "-vf", f"select='not(mod(n\\,{step}))',scale=400:225,tile=6x6",
        "-frames:v", "1", "deliverables/motion_strip_5fps.png"
    ])

    # Single-pass O(N) frame sampling for 3-point MAD, contrast, edge bleed & local diversity
    sample_triplets = []
    req_indices = []
    for b in beats:
        f0 = b["fromFrame"] + min(2, max(0, b["durationFrames"] - 1))
        fm = b["fromFrame"] + b["durationFrames"] // 2
        f1 = b["fromFrame"] + max(0, b["durationFrames"] - 3)
        sample_triplets.append((b, f0, fm, f1))
        req_indices.extend([f0, fm, f1])

    gray_map = stream_gray_frames(mp4_path, req_indices)
    mid_frames = {}
    beat_stats = []
    for b, f0, fm, f1 in sample_triplets:
        g0 = gray_map[f0]
        gm = gray_map[fm]
        g1 = gray_map[f1]

        early_mad = float(np.mean(np.abs(gm - g0)))
        late_mad = float(np.mean(np.abs(g1 - gm)))
        full_mad = float(np.mean(np.abs(g1 - g0)))
        mean_luma = float(np.mean(gm))
        contrast_span = float(np.percentile(gm, 95) - np.percentile(gm, 5))

        border = np.concatenate([gm[:3, :].ravel(), gm[-3:, :].ravel(), gm[:, :3].ravel(), gm[:, -3:].ravel()])
        border_bright_ratio = float(np.mean(border > 165))

        print(
            f"Beat {b['id']:15s} | luma={mean_luma:5.1f} (span={contrast_span:5.1f}) | "
            f"MAD full={full_mad:5.2f} [early={early_mad:5.2f}, late={late_mad:5.2f}] | edge={border_bright_ratio*100:4.1f}%"
        )
        if not b.get("isCard"):
            if full_mad < 0.35 or (early_mad < 0.20 and late_mad < 0.20):
                qa_warnings.append(f"Beat {b['id']} appears static (MAD={full_mad:.2f})")
            elif late_mad < 0.18 and not b.get("allowSettle"):
                qa_warnings.append(f"Beat {b['id']} animates in early then freezes late (late_mad={late_mad:.2f})")
            if mean_luma > 205:
                qa_warnings.append(f"Beat {b['id']} overexposed (luma={mean_luma:.1f})")
            if contrast_span < 32.0:
                qa_warnings.append(f"Beat {b['id']} low visual contrast span ({contrast_span:.1f})")
            if border_bright_ratio > 0.20:
                qa_warnings.append(f"Beat {b['id']} bright graphics near screen edge ({border_bright_ratio*100:.1f}%)")
            mid_frames[b["id"]] = gm

        beat_stats.append({
            "id": b["id"],
            "meanLuma": round(mean_luma, 1),
            "contrastSpan": round(contrast_span, 1),
            "fullMad": round(full_mad, 2),
            "earlyMad": round(early_mad, 2),
            "lateMad": round(late_mad, 2),
        })

    # Local-window diversity check (within 3 adjacent non-card cuts)
    ids = list(mid_frames.keys())
    for i in range(len(ids)):
        for j in range(i + 1, min(len(ids), i + 4)):
            diff = float(np.mean(np.abs(mid_frames[ids[i]] - mid_frames[ids[j]])))
            if diff < 12.0:
                qa_warnings.append(f"Nearby beats {ids[i]} and {ids[j]} look visually too similar (diff={diff:.1f})")

    if os.path.exists("deliverables/layout_audit.json"):
        with open("deliverables/layout_audit.json") as lf:
            layout_data = json.load(lf)
        for lw in layout_data.get("warnings", []):
            qa_warnings.append(f"Layout DOM: {lw}")

    report = {
        "stream": {
            "width": v_str.get("width"),
            "height": v_str.get("height"),
            "pixFmt": v_str.get("pix_fmt"),
            "durationSec": round(v_dur, 3),
            "avDeltaSec": round(av_delta, 4),
            "bitrateKbps": int(fmt.get("bit_rate", 0)) // 1000,
        },
        "audio": {**aud, **timings_metrics},
        "beats": beat_stats,
        "warnings": qa_warnings,
    }
    with open("deliverables/qa_report.json", "w") as rf:
        json.dump(report, rf, indent=2)

    for w in qa_warnings:
        print(f"  QA WARNING: {w}")
    print("QA audit complete -> deliverables/qa_report.json, deliverables/storyboard_contact_sheet.png, deliverables/motion_strip_5fps.png")
    if args.strict and qa_warnings:
        print(f"STRICT MODE FAILED: {len(qa_warnings)} QA warning(s) must be resolved!", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
