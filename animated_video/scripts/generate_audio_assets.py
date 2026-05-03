from __future__ import annotations

import math
import random
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "public" / "audio"
WAV_DIR = AUDIO_DIR / "_generated_wav"
SAMPLE_RATE = 44_100


def envelope(position: float, attack: float = 0.02, release: float = 0.18) -> float:
    if position < attack:
        return position / max(attack, 0.0001)
    if position > 1 - release:
        return max(0.0, (1 - position) / max(release, 0.0001))
    return 1.0


def write_wav(name: str, samples: list[float]) -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    WAV_DIR.mkdir(parents=True, exist_ok=True)
    path = WAV_DIR / f"{name}.wav"
    with wave.open(str(path), "w") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for sample in samples:
            value = int(max(-1, min(1, sample)) * 32767)
            frames.extend(value.to_bytes(2, byteorder="little", signed=True))
        file.writeframes(bytes(frames))


def sine(freq: float, t: float) -> float:
    return math.sin(2 * math.pi * freq * t)


def background() -> list[float]:
    duration = 45.0
    count = int(duration * SAMPLE_RATE)
    chords = [
        (146.83, 220.00, 329.63),
        (164.81, 246.94, 369.99),
        (130.81, 196.00, 293.66),
        (146.83, 220.00, 349.23),
        (164.81, 246.94, 392.00),
        (146.83, 220.00, 329.63),
    ]
    samples: list[float] = []
    for index in range(count):
        t = index / SAMPLE_RATE
        pos = t / duration
        chord = chords[min(len(chords) - 1, int(t // 7.5))]
        pad = (
            0.19 * sine(chord[0], t)
            + 0.11 * sine(chord[1], t)
            + 0.075 * sine(chord[2], t)
            + 0.03 * sine(chord[2] * 2, t)
        )
        pulse = 0.012 * sine(880, t) * max(0, math.sin(2 * math.pi * 0.25 * t))
        slow = 0.72 + 0.18 * math.sin(2 * math.pi * 0.045 * t)
        samples.append((pad + pulse) * slow * envelope(pos, attack=0.04, release=0.08))
    return samples


def click() -> list[float]:
    duration = 0.075
    count = int(duration * SAMPLE_RATE)
    return [
        (0.5 * sine(1300, i / SAMPLE_RATE) + 0.15 * sine(2600, i / SAMPLE_RATE))
        * envelope(i / count, attack=0.015, release=0.72)
        for i in range(count)
    ]


def pop() -> list[float]:
    duration = 0.16
    count = int(duration * SAMPLE_RATE)
    samples: list[float] = []
    for i in range(count):
        t = i / SAMPLE_RATE
        pos = i / count
        freq = 520 + 280 * (1 - pos)
        samples.append(0.45 * sine(freq, t) * envelope(pos, attack=0.025, release=0.68))
    return samples


def message() -> list[float]:
    duration = 0.22
    count = int(duration * SAMPLE_RATE)
    samples: list[float] = []
    for i in range(count):
        t = i / SAMPLE_RATE
        pos = i / count
        tone_a = 0.32 * sine(740, t) * envelope(pos, attack=0.02, release=0.58)
        tone_b = 0.26 * sine(980, t - 0.065) * envelope(max(0, pos - 0.28), attack=0.02, release=0.52)
        samples.append(tone_a + tone_b)
    return samples


def typing() -> list[float]:
    duration = 0.045
    count = int(duration * SAMPLE_RATE)
    random.seed(7)
    return [
        (0.28 * sine(1700, i / SAMPLE_RATE) + random.uniform(-0.06, 0.06))
        * envelope(i / count, attack=0.01, release=0.82)
        for i in range(count)
    ]


def whoosh() -> list[float]:
    duration = 0.55
    count = int(duration * SAMPLE_RATE)
    random.seed(11)
    last = 0.0
    samples: list[float] = []
    for i in range(count):
        t = i / SAMPLE_RATE
        pos = i / count
        last = last * 0.92 + random.uniform(-1, 1) * 0.08
        sweep = sine(180 + 420 * pos, t) * 0.16
        samples.append((last * 0.28 + sweep) * envelope(pos, attack=0.08, release=0.5))
    return samples


def success() -> list[float]:
    duration = 0.95
    count = int(duration * SAMPLE_RATE)
    notes = [(523.25, 0.0), (659.25, 0.15), (783.99, 0.3), (1046.5, 0.48)]
    samples: list[float] = []
    for i in range(count):
        t = i / SAMPLE_RATE
        value = 0.0
        for freq, start in notes:
            local = t - start
            if local >= 0:
                pos = min(1, local / 0.42)
                value += 0.22 * sine(freq, local) * envelope(pos, attack=0.03, release=0.64)
        samples.append(value * envelope(i / count, attack=0.02, release=0.35))
    return samples


def main() -> None:
    tracks = {
        "background": background(),
        "click": click(),
        "pop": pop(),
        "whoosh": whoosh(),
        "message": message(),
        "typing": typing(),
        "success": success(),
    }
    for name, samples in tracks.items():
        write_wav(name, samples)
        print(f"generated {name}.wav")


if __name__ == "__main__":
    main()
