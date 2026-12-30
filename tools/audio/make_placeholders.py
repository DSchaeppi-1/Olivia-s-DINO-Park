"""Makes the Step 1 chime from pure maths, so there is no licence to track.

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

out = pathlib.Path(__file__).resolve().parents[2] / "src/assets/audio/chime.ogg"

samples = []
total = int(RATE * SECONDS)
for i in range(total):
    t = i / RATE
    attack = min(1.0, t / 0.006)
    release = min(1.0, (total - i) / (RATE * 0.05))
    tone = sum(a * math.exp(-k * t) * math.sin(2 * math.pi * NOTE * p * t) for p, a, k in PARTIALS)
    samples.append(tone * attack * release)
top = max(abs(s) for s in samples)
pcm = array.array("h", (int(s / top * PEAK * 32767) for s in samples))

with tempfile.TemporaryDirectory() as tmp:
    wav = pathlib.Path(tmp) / "chime.wav"
    with wave.open(str(wav), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(pcm.tobytes())
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-c:a", "libvorbis", "-q:a", "5", "-bitexact", str(out)],
        check=True,
    )
print(f"{out.name}: {out.stat().st_size} bytes")
