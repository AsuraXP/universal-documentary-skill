#!/usr/bin/env python3
"""
Clean workspace reset before starting a brand-new video production inside this folder.
Clears previous src/scenes/, src/audio/, public/audio_mix.wav, and deliverables/ while keeping
all core toolkit modules, fonts, scripts, and examples/ intact.
"""
import argparse, glob, json, os, shutil

def main():
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    os.chdir(repo_root)

    ap = argparse.ArgumentParser()
    ap.add_argument("--title", default="New Documentary Project", help="Title for empty audio_plan.json")
    args = ap.parse_args()

    for path in glob.glob("src/scenes/*.tsx"):
        os.remove(path)
    for path in glob.glob("src/audio/*"):
        if os.path.isfile(path):
            os.remove(path)
    if os.path.exists("public/audio_mix.wav"):
        os.remove("public/audio_mix.wav")
    shutil.rmtree("deliverables", ignore_errors=True)
    os.makedirs("deliverables", exist_ok=True)
    os.makedirs("src/scenes", exist_ok=True)
    os.makedirs("src/audio", exist_ok=True)

    plan = {
        "title": args.title,
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "sources": [],
        "ambientBed": "room_tone",
        "underscore": "none",
        "beats": [],
    }
    with open("src/audio_plan.json", "w") as f:
        json.dump(plan, f, indent=2)
        f.write("\n")

    with open("src/timings.json", "w") as f:
        json.dump({
            "fps": 30,
            "durationSeconds": 0,
            "totalFrames": 0,
            "beats": [],
            "loudnessPerFrame": [],
        }, f, indent=2)
        f.write("\n")

    print(f"Reset project workspace cleanly for '{args.title}'.")
    print("Next: author src/audio_plan.json + src/scenes/Beat*.tsx + src/MainVideo.tsx, then run:")
    print("  python3 scripts/build_video.py MainVideo src/audio_plan.json")

if __name__ == "__main__":
    main()
