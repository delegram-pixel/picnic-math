#!/usr/bin/env python3
"""Picnic Math — build the bundled narration voice pack.

Every spoken line in the games is rendered once with the open-source Kokoro
text-to-speech model (warm, natural voice `af_heart`), trimmed, loudness-matched
and encoded as small mono MP3s in assets/voice/. A lookup map is written to
js/voice-map.js so the browser can play a real recording for each line, with the
device's Web Speech voice only as a fallback if a line is ever missing.

This is a build-time tool. Nothing here runs in the browser and the app makes
no network calls.

One-time setup (outside the repo):

    uv venv --python 3.12 /tmp/tts && . /tmp/tts/bin/activate
    uv pip install kokoro-onnx soundfile numpy
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

Then from the project root (needs ffmpeg with libmp3lame on PATH):

    /tmp/tts/bin/python tools/voice_gen.py --model /tmp/kokoro-v1.0.onnx --voices /tmp/voices-v1.0.bin

If you add or change any narration line in js/add.js, js/share.js, js/core.js
or js/audio.js, add the new sentence(s) below, re-run this script, and bump the
CACHE version in sw.js (and add new MP3s to SHELL).

Voice: Kokoro-82M by hexgrad (Apache-2.0), inference via kokoro-onnx (MIT).
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "assets" / "voice"
MAP_JS = ROOT / "js" / "voice-map.js"
REPORT = Path("/tmp/opencode/tts/voice-report.json")

VOICE = "af_heart"
LANG = "en-us"
SPEED = 0.9          # a touch slower than default, friendly for young listeners
SPEED_COUNT = 0.72   # counting numbers are extra clear and unhurried

WORDS = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve"
]
FRUITS = [
    ("strawberry", "strawberries"),
    ("clementine", "clementines"),
    ("lime", "limes"),
    ("blueberry", "blueberries"),
    ("peach", "peaches"),
]
# Keep in sync with SHARE_ROUNDS in js/core.js (in order).
SHARE_ROUNDS = [
    (2, 2), (3, 2), (2, 3), (4, 2), (3, 3), (2, 4), (3, 4), (4, 3)
]
# Keep in sync with stickerSpeechSuffix() in js/core.js and GOALS[].speech.
STICKER_SUFFIXES = {
    "none": "",
    "fill": " You earned a sticker: fill the blanket to ten.",
    "share": " You earned a sticker: share cookies fairly.",
    "rounds": " You earned a sticker: play three picnic rounds.",
    "two": " You earned two new stickers!",
    "three": " You earned three new stickers!",
}


def w(n):
    return WORDS[n]


def cap(s):
    return s[:1].upper() + s[1:]


def add(lines, ident, text, speed=SPEED):
    lines.append((ident, text, speed))


def build_lines():
    """Every string the app can pass to speak()/speakAsync(), with a stable id."""
    lines = []

    # --- shared / top bar
    add(lines, "ui-sound-on", "Sound is on.")

    # --- Make 10: session start, reset, roll narration
    add(lines, "add-start", "Make ten. Roll the die, then add fruit to the blanket.")
    add(lines, "add-reset", "New blanket! Roll the die.")
    add(lines, "add-roll-1", "You rolled one. Tap the fruit to add it to the blanket.")
    add(lines, "add-roll-2", "You rolled two. Tap or drag each fruit onto the blanket.")
    add(lines, "add-roll-3", "You rolled three. Tap or drag each fruit onto the blanket.")

    # --- Make 10: prompt after placing the first group (prev == 0)
    for one, many in FRUITS:
        for count in (1, 2, 3):
            noun = one if count == 1 else many
            add(lines, "add-prompt-%s-%d" % (one, count),
                cap(w(count)) + " " + noun + " on the blanket. Roll again!")

    # --- Make 10: prompt after adding a group (prev > 0, total <= 9)
    for prev in range(1, 9):
        for count in (1, 2, 3):
            total = prev + count
            if total <= 9:
                add(lines, "add-prompt-eq-%d-%d" % (prev, count),
                    cap(w(prev)) + " and " + w(count) + " make " + w(total) + ". Roll again!")

    # --- Make 10: blanket full celebration (prev + count == 10)
    for prev, count in ((7, 3), (8, 2), (9, 1)):
        for sid, suffix in STICKER_SUFFIXES.items():
            text = ("Ten! You made ten! " + cap(w(prev)) + " and " + w(count) +
                    " make ten." + suffix)
            add(lines, "add-full-%d-%d-%s" % (prev, count, sid), text)

    # --- Count with me: one ... ten
    for n in range(1, 11):
        add(lines, "count-%d" % n, w(n), speed=SPEED_COUNT)

    # --- Share Fair: round intros
    for i, (plates, per) in enumerate(SHARE_ROUNDS, 1):
        total = plates * per
        add(lines, "share-intro-%d" % i,
            cap(w(plates)) + " plates, " + w(total) + " cookies. Share them fairly. "
            "Every plate gets the same number.")

    # --- Share Fair: prompts
    add(lines, "share-almost",
        "Almost! Every plate needs the same number. Tap a cookie on a plate to put it back.")
    add(lines, "share-keep", "Keep sharing! Every plate needs the same number.")
    add(lines, "share-tidy", "All back in the tray. Share them fairly.")

    # --- Share Fair: fair-share celebration
    for i, (plates, per) in enumerate(SHARE_ROUNDS, 1):
        total = plates * per
        repeated = cap(" plus ".join([w(per)] * plates)) + " makes " + w(total) + "."
        groups = cap(w(plates)) + " groups of " + w(per) + " make " + w(total) + "."
        for sid, suffix in STICKER_SUFFIXES.items():
            add(lines, "share-fair-%d-%s" % (i, sid),
                "Fair share! " + repeated + " " + groups + suffix)

    return lines


def trim_and_level(samples, sr):
    s = np.asarray(samples, dtype=np.float32)
    loud = np.abs(s) > 0.006
    idx = np.flatnonzero(loud)
    if idx.size:
        pad = int(0.045 * sr)
        s = s[max(0, idx[0] - pad):min(len(s), idx[-1] + pad)]
    rms = float(np.sqrt(np.mean(np.square(s)))) if s.size else 0.0
    if rms > 1e-5:
        s = s * (10 ** (-18.0 / 20.0) / rms)      # ~-18 dBFS RMS, even loudness
    peak = float(np.max(np.abs(s))) if s.size else 0.0
    if peak > 0.89:
        s = s * (0.89 / peak)                     # leave headroom below 0 dBFS
    fade = min(int(0.006 * sr), len(s) // 4)
    if fade > 0:
        ramp = np.linspace(0.0, 1.0, fade, dtype=np.float32)
        s[:fade] *= ramp
        s[-fade:] *= ramp[::-1]
    return s


def encode_mp3(wav_path, mp3_path):
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path),
        "-ac", "1", "-ar", "44100", "-codec:a", "libmp3lame", "-b:a", "64k",
        "-map_metadata", "-1", str(mp3_path),
    ]
    subprocess.run(cmd, check=True)


def probe_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(path)
    ], text=True)
    return float(out.strip())


def main():
    ap = argparse.ArgumentParser(description="Render Picnic Math narration clips")
    ap.add_argument("--model", required=True, help="path to kokoro-v1.0.onnx")
    ap.add_argument("--voices", required=True, help="path to voices-v1.0.bin")
    ap.add_argument("--voice", default=VOICE)
    ap.add_argument("--only", default="", help="comma-separated ids to re-render (debug)")
    args = ap.parse_args()

    lines = build_lines()
    ids = [l[0] for l in lines]
    texts = [l[1] for l in lines]
    assert len(set(ids)) == len(ids), "duplicate clip id"
    assert len(set(texts)) == len(texts), "duplicate narration text"

    only = set(filter(None, args.only.split(",")))
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    kokoro = Kokoro(args.model, args.voices)

    report = []
    with tempfile.TemporaryDirectory(prefix="picnic-voice-") as td:
        for i, (ident, text, speed) in enumerate(lines, 1):
            mp3 = VOICE_DIR / (ident + ".mp3")
            if only and ident not in only:
                if not mp3.exists():
                    print("MISSING (not in --only):", ident, file=sys.stderr)
                continue
            samples, sr = kokoro.create(text, voice=args.voice, speed=speed, lang=LANG)
            samples = trim_and_level(samples, sr)
            wav = Path(td) / (ident + ".wav")
            sf.write(str(wav), samples, sr, subtype="PCM_16")
            encode_mp3(wav, mp3)
            dur = probe_duration(mp3)
            report.append({"id": ident, "file": mp3.name, "text": text, "duration": round(dur, 2)})
            print("[%3d/%d] %5.2fs  %-32s %s" % (i, len(lines), dur, ident, text[:64]), flush=True)

    # Clean stale clips that are no longer in the script.
    expected = {ident + ".mp3" for ident, _, _ in lines}
    for old in VOICE_DIR.glob("*.mp3"):
        if old.name not in expected:
            old.unlink()
            print("removed stale", old.name)

    missing = [ident for ident, _, _ in lines if not (VOICE_DIR / (ident + ".mp3")).exists()]
    if missing:
        print("ERROR: missing clips: " + ", ".join(missing), file=sys.stderr)
        sys.exit(1)

    # Lookup map: exact spoken text -> clip path (relative, so any sub-path host works).
    mapping = {}
    for ident, text, _ in lines:
        mapping[text] = "assets/voice/" + ident + ".mp3"
    body = json.dumps(mapping, ensure_ascii=False, indent=2)
    MAP_JS.write_text(
        "/* Generated by tools/voice_gen.py. Bump CACHE in sw.js when this list changes. */\n"
        "window.PICNIC_VOICE = " + body + ";\n",
        encoding="utf-8"
    )

    # Full metadata for tests / reports.
    full = []
    for ident, text, _ in lines:
        mp3 = VOICE_DIR / (ident + ".mp3")
        full.append({"id": ident, "file": mp3.name, "text": text, "duration": round(probe_duration(mp3), 2)})
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(full, indent=2), encoding="utf-8")

    total = sum(r["duration"] for r in full)
    size = sum((VOICE_DIR / r["file"]).stat().st_size for r in full)
    print("\n%d clips, %.1f s of audio, %.2f MB on disk" % (len(full), total, size / (1024 * 1024)))
    print("map:", MAP_JS)
    print("report:", REPORT)


if __name__ == "__main__":
    main()
