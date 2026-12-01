#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

VOICES_DIR="${PIPER_VOICES_DIR:-$HOME/.cache/doc-video-engine/voices}"
DOWNLOAD_ALL=0
if [[ "${1:-}" == "--all-voices" ]]; then
  DOWNLOAD_ALL=1
fi

echo "==> [1/5] Checking system packages (ffmpeg, Chromium shared libs, fonts)..."
if command -v apt-get >/dev/null 2>&1; then
  MISSING_APT=()
  for pkg in ffmpeg fonts-liberation libnss3 libnspr4 libgbm1; do
    dpkg -s "$pkg" >/dev/null 2>&1 || MISSING_APT+=("$pkg")
  done
  if [[ ${#MISSING_APT[@]} -gt 0 ]]; then
    echo "Installing missing apt packages: ${MISSING_APT[*]}"
    if [[ $EUID -eq 0 ]]; then
      apt-get update && apt-get install -y --no-install-recommends "${MISSING_APT[@]}"
    elif command -v sudo >/dev/null 2>&1; then
      sudo apt-get update && sudo apt-get install -y --no-install-recommends "${MISSING_APT[@]}"
    else
      echo "WARN: Please install manually: ${MISSING_APT[*]}" >&2
    fi
  else
    echo "All required apt packages already installed."
  fi
elif [[ "$(uname)" == "Darwin" ]]; then
  if ! command -v ffmpeg >/dev/null 2>&1; then
    echo "Please install ffmpeg first: brew install ffmpeg" >&2
    exit 1
  fi
fi

echo "==> [2/5] Installing Python dependencies (piper-tts, numpy, scipy, pillow)..."
if ! python3 -c "import piper, numpy, scipy, PIL" >/dev/null 2>&1; then
  python3 -m pip install piper-tts numpy scipy pillow || \
    python3 -m pip install --break-system-packages piper-tts numpy scipy pillow
else
  echo "Python audio/imaging packages already installed."
fi

echo "==> [3/5] Installing Node / Remotion dependencies..."
if [[ ! -d node_modules/@remotion/cli ]]; then
  if [[ -f package-lock.json ]]; then
    npm ci
  else
    npm install
  fi
else
  echo "node_modules already present."
fi

echo "==> [4/5] Ensuring Remotion headless browser..."
npx remotion browser ensure || true

echo "==> [5/5] Warming Piper TTS voices in $VOICES_DIR..."
mkdir -p "$VOICES_DIR"
VOICES=(en_US-ryan-medium en_US-lessac-medium)
if [[ $DOWNLOAD_ALL -eq 1 ]]; then
  VOICES=(en_US-ryan-medium en_US-lessac-medium en_US-joe-medium en_US-amy-medium en_GB-alan-medium en_GB-jenny_dioco-medium)
fi
for v in "${VOICES[@]}"; do
  if [[ ! -f "$VOICES_DIR/${v}.onnx" ]]; then
    python3 -m piper.download_voices --download-dir "$VOICES_DIR" "$v"
  else
    echo "Voice already cached: $v"
  fi
done

echo ""
echo "Setup complete! Test the pipeline with:"
echo "  cd \"$ROOT_DIR\" && python3 scripts/build_video.py MainVideo src/audio_plan.json"
