"""Create original, deterministic environmental music loops without samples."""
import json
import math
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/audio"
REPORT = ROOT / "verification/sound-kit/environment-measurements.json"
RATE = 24000
DURATION = 48
SEGMENT = 12
FADE = 2
TARGET_PEAK = 10 ** (-12 / 20)


def frequency(midi_note):
    tempered = 440 * 2 ** ((midi_note - 69) / 12)
    return round(tempered * DURATION) / DURATION


def render(chords):
    total = RATE * DURATION
    samples = []
    for i in range(total):
        t = i / RATE
        segment = int(t // SEGMENT) % len(chords)
        offset = t - int(t // SEGMENT) * SEGMENT
        if offset < FADE:
            progress = offset / FADE
            active = ((segment - 1) % len(chords), math.cos(progress * math.pi / 2), segment, math.sin(progress * math.pi / 2))
        elif offset > SEGMENT - FADE:
            progress = (offset - (SEGMENT - FADE)) / FADE
            active = (segment, math.cos(progress * math.pi / 2), (segment + 1) % len(chords), math.sin(progress * math.pi / 2))
        else:
            active = (segment, 1.0, segment, 0.0)

        value = 0.0
        for chord_index, weight in ((active[0], active[1]), (active[2], active[3])):
            if weight == 0:
                continue
            chord = chords[chord_index]
            for note_index, note in enumerate(chord):
                hz = frequency(note)
                phase = 2 * math.pi * round(hz * DURATION) * i / total
                harmonic = math.sin(phase) + 0.22 * math.sin(phase * 2) + 0.06 * math.sin(phase * 3)
                shimmer = 0.82 + 0.18 * math.sin(2 * math.pi * (0.25 + note_index * 0.0625) * t)
                value += weight * harmonic * shimmer / len(chord)
        samples.append(value)

    peak = max(abs(sample) for sample in samples)
    scale = TARGET_PEAK / peak if peak else 1.0
    pcm = struct.pack("<" + "h" * total, *(max(-32768, min(32767, round(sample * scale * 32767))) for sample in samples))
    rms = math.sqrt(sum(sample * sample for sample in samples) / total)
    metrics = {
        "duration_seconds": DURATION,
        "sample_rate_hz": RATE,
        "channels": 1,
        "sample_format": "16-bit PCM WAV",
        "peak_dbfs": round(20 * math.log10(peak * scale), 3),
        "rms_dbfs": round(20 * math.log10(rms * scale), 3),
        "bytes": len(pcm) + 44,
        "source": "deterministic oscillator synthesis; no recordings or external samples",
        "loop_period_seconds": DURATION,
    }
    first = struct.unpack_from("<h", pcm, 0)[0]
    last = struct.unpack_from("<h", pcm, len(pcm) - 2)[0]
    metrics["loop_boundary_delta_dbfs"] = round(20 * math.log10(abs(last - first) / 32768 or 1e-9), 3)
    return pcm, metrics


layers = {
    "celestial-ambient": [[43, 50, 57, 62, 67], [46, 53, 60, 65, 70], [41, 48, 55, 60, 64], [45, 52, 57, 62, 69]],
    "library-ambient": [[48, 55, 62, 64, 71], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 60, 62]],
    "alchemy-ambient": [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [48, 55, 60, 64, 67], [45, 52, 57, 60, 64]],
}
REPORT.parent.mkdir(parents=True, exist_ok=True)
results = {}
for name, chords in layers.items():
    pcm, metrics = render(chords)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(pcm)
    results[f"{name}.wav"] = metrics
REPORT.write_text(json.dumps(results, indent=2) + "\n")
print(json.dumps(results, indent=2))
