"""Makes the chime, and the hum that stands in for the voice, from pure maths, so there is no licence to track.

A soft marimba-like note: a sine with a few quickly fading overtones.
Run with: npm run assets   (needs python3 and ffmpeg)
"""
import array
import math
import pathlib
import subprocess
import tempfile
import wave

RATE = 44100
SECONDS = 0.9
NOTE = 523.25  # C5
PARTIALS = [(1.0, 1.0, 5.0), (3.93, 0.22, 14.0), (9.2, 0.07, 30.0)]  # pitch, loudness, fade speed
PEAK = 0.5  # leaves room, so quick taps never sound harsh

folder = pathlib.Path(__file__).resolve().parents[2] / "src/assets/audio"


def make(name, seconds, note, partials, attack_s, release_s, peak):
    samples = []
    total = int(RATE * seconds)
    for i in range(total):
        t = i / RATE
        attack = min(1.0, t / attack_s)
        release = min(1.0, (total - i) / (RATE * release_s))
        tone = sum(a * math.exp(-k * t) * math.sin(2 * math.pi * note * p * t) for p, a, k in partials)
        samples.append(tone * attack * release)
    top = max(abs(s) for s in samples)
    pcm = array.array("h", (int(s / top * peak * 32767) for s in samples))

    out = folder / name
    with tempfile.TemporaryDirectory() as tmp:
        wav = pathlib.Path(tmp) / "sound.wav"
        with wave.open(str(wav), "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(RATE)
            f.writeframes(pcm.tobytes())
        folder.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-c:a", "libvorbis", "-q:a", "5", "-bitexact", str(out)],
            check=True,
        )
    print(f"{out.name}: {out.stat().st_size} bytes")


make("chime.ogg", SECONDS, NOTE, PARTIALS, 0.006, 0.05, PEAK)
# One soft "mm" per word, until the real voices are made.
make("hum.ogg", 0.21, 233.08, [(1.0, 1.0, 2.0), (2.0, 0.35, 4.0), (3.0, 0.12, 6.0)], 0.04, 0.09, 0.4)
