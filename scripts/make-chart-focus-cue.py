"""Build a chart-focus cue from Inner Orbit's original whoosh and chime assets."""
import json, math, struct, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public/assets/audio"
RATE = 24000
DELAY = round(0.16 * RATE)
PEAK_LIMIT = 10 ** (-9 / 20)


def read_samples(name):
    with wave.open(str(AUDIO / name), "rb") as source:
        if (source.getnchannels(), source.getsampwidth(), source.getframerate()) != (1, 2, RATE):
            raise ValueError(f"Unexpected WAV format: {name}")
        data = source.readframes(source.getnframes())
    count = len(data) // 2
    return list(struct.unpack("<" + "h" * count, data))


whoosh = read_samples("realm-travel.wav")
chime = read_samples("gateway-arrival.wav")
samples = [0.0] * max(len(whoosh), DELAY + len(chime))
for i, value in enumerate(whoosh):
    samples[i] += value / 32768 * 0.72
for i, value in enumerate(chime):
    samples[DELAY + i] += value / 32768 * 0.72

peak = max(map(abs, samples))
scale = min(1.0, PEAK_LIMIT / peak) if peak else 1.0
fade = round(0.12 * RATE)
for i in range(len(samples)):
    samples[i] *= scale * min(1.0, i / (RATE * 0.015), (len(samples) - 1 - i) / fade)

output = [max(-32768, min(32767, round(value * 32767))) for value in samples]
with wave.open(str(AUDIO / "chart-focus.wav"), "wb") as target:
    target.setnchannels(1)
    target.setsampwidth(2)
    target.setframerate(RATE)
    target.writeframes(struct.pack("<" + "h" * len(output), *output))

peak = max(map(abs, samples))
rms = math.sqrt(sum(value * value for value in samples) / len(samples))
report = {
    "duration_seconds": len(samples) / RATE,
    "peak_dbfs": round(20 * math.log10(peak), 2),
    "rms_dbfs": round(20 * math.log10(rms), 2),
    "source_cues": ["realm-travel.wav", "gateway-arrival.wav"],
    "chime_offset_seconds": DELAY / RATE,
}
(ROOT / "verification/sound-kit/chart-focus-measurements.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report))
