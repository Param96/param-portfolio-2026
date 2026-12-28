"""Prepares the downloaded recordings in public/audio. macOS only (uses afconvert).

    python3 scripts/world/sound.py meadow <folder with the originals>   # the homepage
    python3 scripts/world/sound.py castle <folder with the originals>   # the Projects page
    python3 scripts/world/sound.py library <folder with the originals>  # the Research page
    python3 scripts/world/sound.py woods -                              # the Blog page: composed and made here, needs no originals
    python3 scripts/world/sound.py signal -                             # the Contact page: the same

Music is only evened out in volume and re-encoded. Nature sounds are also cut into
seamless loops: each file is one loop plus one extra second of its own beginning, and
the player loops from 0.5 s to 0.5 s + LOOP, so encoder padding is never heard.
Where each original came from is listed in public/audio/CREDITS.md.
"""

import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from types import SimpleNamespace

import numpy as np

RATE = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio"
MUSIC = {
    "classical-6": "m713.mp3",
    "wedding-01": "m657.mp3",
    "wedding-02": "m660.mp3",
    "fifth-of-february": "m1028.mp3",
    "rest-now": "m584.mp3",
    "close-your-eyes-now": "m1022.mp3",
}
# name: (original, first second, loop seconds, cross-fade seconds, loudness in dB)
LOOPS = {
    "birds-morning": ("s2472.src.wav", 20, 45, 3, -33),
    "birds-meadow": ("s28.src.wav", 0.5, 30, 2, -35),
    "wind": ("s1237.src.wav", 0, 21, 3, -34),
    "stream": ("s3126.src.wav", 0, 40, 4, -33),
    "crickets": ("s1789.src.wav", 3, 32, 3, -36),
    "forest": ("s1220.src.wav", 80, 40, 4, -36),
}
TOUCHES = {"page": "s1104.src.wav", "latch": "s1924.src.wav"}


def read(path: Path, channels: int) -> np.ndarray:
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / "in.wav"
        subprocess.run(
            [
                "afconvert",
                "-f",
                "WAVE",
                "-d",
                f"LEI16@{RATE}",
                "-c",
                str(channels),
                path,
                wav,
            ],
            check=True,
        )
        with wave.open(str(wav)) as file:
            data = np.frombuffer(file.readframes(file.getnframes()), np.int16)
    return data.reshape(-1, channels).astype(np.float64) / 32768


def write(name: str, data: np.ndarray, bitrate: int) -> None:
    target = OUT / f"{name}.m4a"
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / "out.wav"
        with wave.open(str(wav), "wb") as file:
            file.setnchannels(data.shape[1])
            file.setsampwidth(2)
            file.setframerate(RATE)
            file.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())
        subprocess.run(
            [
                "afconvert",
                "-f",
                "m4af",
                "-d",
                "aac",
                "-b",
                str(bitrate),
                "-q",
                "127",
                wav,
                target,
            ],
            check=True,
        )
    print(
        f"{target.relative_to(OUT)}  {len(data) / RATE:.1f}s  {target.stat().st_size // 1024} KB"
    )


def level(data: np.ndarray, loudness: float, ceiling: float = 0.7) -> np.ndarray:
    """Scale to a loudness measured over the parts that are actually sounding."""
    size = RATE // 5
    blocks = np.sqrt(
        (data[: len(data) // size * size].reshape(-1, size * data.shape[1]) ** 2).mean(
            1
        )
    )
    heard = blocks[blocks > np.median(blocks) * 0.3]
    gain = 10 ** (loudness / 20) / np.sqrt((heard**2).mean())
    return data * min(gain, ceiling / np.abs(data).max())


def without_rumble(data: np.ndarray, below: float = 110) -> np.ndarray:
    spectrum = np.fft.rfft(data, axis=0)
    hertz = np.fft.rfftfreq(len(data), 1 / RATE)
    return np.fft.irfft(
        spectrum * np.clip(hertz / below, 0, 1)[:, None] ** 2, n=len(data), axis=0
    )


def looped(data: np.ndarray, start: float, seconds: float, fade: float) -> np.ndarray:
    first, length, over = int(start * RATE), int(seconds * RATE), int(fade * RATE)
    body = data[first : first + length].copy()
    ramp = np.sin(np.linspace(0, np.pi / 2, over))[:, None]
    body[:over] = (
        body[:over] * ramp + data[first + length : first + length + over] * ramp[::-1]
    )
    return body


CASTLE_MUSIC = (
    "enchanted-journey",
    "morning",
    "village-consort",
    "pippin-the-hunchback",
    "midnight-tale",
    "water-lily",
    "teller-of-the-tales",
    "ascending-the-vale",
    "frozen-star",
)


def through_stone(
    data: np.ndarray, above: float, wet: float, seconds: float = 1.6
) -> np.ndarray:
    """Heard from the next room: softer above `above` hertz, with the echo of a stone hall."""
    size = len(data) + int(seconds * RATE)
    hertz = np.fft.rfftfreq(size, 1 / RATE)
    muffled = np.fft.rfft(data[:, 0], n=size) / (1 + (hertz / above) ** 2)
    at = np.arange(int(seconds * RATE)) / RATE
    echo = np.random.default_rng(7).normal(size=len(at)) * np.exp(-at * 6.9 / seconds)
    echo /= np.sqrt((echo**2).sum())
    return np.fft.irfft(
        muffled * ((1 - wet) + wet * np.fft.rfft(echo, n=size)), n=size
    )[:, None]


def scattered(
    seconds: float, pieces: list[tuple[np.ndarray, float, float]]
) -> np.ndarray:
    """Short sounds with long rests between them, on a loop. Each is (sound, second, gain)."""
    body = np.zeros((int(seconds * RATE), 1))
    for sound, at, gain in pieces:
        body[(np.arange(len(sound)) + int(at * RATE)) % len(body)] += sound * gain
    return body


def cut(data: np.ndarray, start: float, end: float) -> np.ndarray:
    piece, edge = data[int(start * RATE) : int(end * RATE)].copy(), int(0.03 * RATE)
    piece[:edge] *= np.linspace(0, 1, edge)[:, None]
    piece[-edge:] *= np.linspace(1, 0, edge)[:, None]
    return piece


def ticking(data: np.ndarray, start: float, about: float) -> np.ndarray:
    """A loop that is a whole number of the clock's own swings long, so it never stumbles."""
    first, size = int(start * RATE), int(2 * RATE)
    loudness = np.convolve(np.abs(data[:, 0]), np.ones(220) / 220, "same")
    pattern = loudness[first : first + size]
    spans = np.arange(int((about - 1.2) * RATE), int((about + 1.2) * RATE), 20)
    best = max(
        spans,
        key=lambda span: float(
            np.dot(
                pattern - pattern.mean(), loudness[first + span : first + span + size]
            )
        ),
    )
    return looped(data, start, best / RATE, 0.05)


def castle(source: Path) -> None:
    for name in CASTLE_MUSIC:
        write(f"castle/{name}", level(read(source / f"{name}.mp3", 2), -23), 96000)
    anvil = without_rumble(read(source / "3589.mp3", 1))
    strikes = [
        through_stone(cut(anvil, start, end), 2200, 0.45)
        for start, end in ((0, 6), (12, 19))
    ]
    robin, blackbird = (
        through_stone(without_rumble(read(source / f"{item}.mp3", 1), 600), 5000, 0.3)
        for item in ("1670", "3503")
    )
    clock = ticking(without_rumble(read(source / "1567.mp3", 1)), 1, 14)
    loops = {
        "forge": level(
            scattered(58, [(strikes[0], 5, 0.8), (strikes[1], 32, 1)]), -31, 0.45
        ),
        "clock": level(clock, -34, 0.4),
        "hearth": level(
            looped(without_rumble(read(source / "2857.mp3", 1)), 1, 40, 3), -31, 0.5
        ),
        "draught": level(
            looped(
                through_stone(
                    without_rumble(read(source / "1714.mp3", 1), 90), 500, 0.5
                ),
                5,
                50,
                5,
            ),
            -33,
            0.4,
        ),
        "garden": level(
            scattered(71, [(robin, 9, 0.8), (blackbird, 31, 0.7), (robin, 52, 0.55)]),
            -33,
            0.4,
        ),
    }
    for name, body in loops.items():
        write(f"castle/{name}", np.concatenate([body, body[:RATE]]), 64000)
        print(f"    loop {len(body) / RATE:.3f} s")


def meadow(source: Path) -> None:
    for name, original in MUSIC.items():
        write(f"music/{name}", level(read(source / original, 2), -23), 96000)
    for name, (original, start, seconds, fade, loudness) in LOOPS.items():
        body = level(
            looped(without_rumble(read(source / original, 1)), start, seconds, fade),
            loudness,
            0.4,
        )
        write(f"nature/{name}", np.concatenate([body, body[:RATE]]), 64000)
    # One 14 second gust, laid over itself three times so the leaves never repeat in step.
    gust, body = without_rumble(read(source / "s2427.src.wav", 1)), np.zeros(
        (36 * RATE, 1)
    )
    for at, gain in ((0, 0.6), (10.5, 1), (22, 0.75)):
        body[(np.arange(len(gust)) + int(at * RATE)) % len(body)] += gust * gain
    body = level(body, -36, 0.4)
    write("nature/leaves", np.concatenate([body, body[:RATE]]), 64000)
    for name, original in TOUCHES.items():
        data = read(source / original, 1)
        write(f"touch/{name}", data * 0.3 / np.abs(data).max(), 64000)


LIBRARY_MUSIC = (
    "prelude-in-c",
    "skyward",
    "sinfonia-number-5",
    "enchanted-valley",
    "sheep-may-safely-graze",
    "suonatore-di-liuto",
    "lamentation",
    "fairytale-waltz",
    "gymnopedie-no-3",
    "frost-waltz",
)


def library(source: Path) -> None:
    """The library's own sounds are made here from noise and sine waves, so nobody else has any rights in them."""
    dice = np.random.default_rng(1475)

    def hiss(seconds: float, low: float, high: float) -> np.ndarray:
        """Noise between two pitches, in hertz, with soft edges to the band."""
        size = int(seconds * RATE)
        hertz = np.fft.rfftfreq(size, 1 / RATE)
        band = 1 / (1 + (low / np.maximum(hertz, 1)) ** 4) / (1 + (hertz / high) ** 4)
        noise = np.fft.irfft(np.fft.rfft(dice.normal(size=size)) * band, n=size)
        return noise / np.abs(noise).max()

    def swell(seconds: float, points: list[tuple[float, float]]) -> np.ndarray:
        return np.interp(np.arange(int(seconds * RATE)) / RATE, *zip(*points))

    def knock(pitches: tuple[tuple[float, float], ...], decay: float) -> np.ndarray:
        """Something small and solid being struck."""
        at = np.arange(int(decay * 6 * RATE)) / RATE
        body = sum(
            gain * np.sin(2 * np.pi * pitch * at) for pitch, gain in pitches
        ) * np.exp(-at / decay)
        body[: int(0.004 * RATE)] += hiss(0.004, 900, 7000) * 0.5
        return body

    def leaf() -> np.ndarray:
        """A page lifts, sweeps over and settles."""
        long = dice.uniform(0.75, 1.05)
        sweep = hiss(long, 1300, 6500) * swell(
            long,
            [
                (0, 0),
                (0.1, 0.35),
                (0.22, 0.16),
                (long * 0.6, 0.9),
                (long * 0.74, 0.3),
                (long, 0),
            ],
        )
        flutter = 0.72 + 0.28 * np.interp(
            np.arange(len(sweep)),
            np.linspace(0, len(sweep), 40),
            dice.uniform(-1, 1, 40),
        )
        sweep *= flutter
        settle = hiss(0.16, 220, 1500) * swell(0.16, [(0, 0), (0.012, 0.55), (0.16, 0)])
        start = int(len(sweep) * 0.76)
        sweep[start : start + len(settle)] += settle[: len(sweep) - start]
        return sweep[:, None]

    def writing(words: int) -> np.ndarray:
        """A nib on rough paper: strokes in groups, with a breath between words."""
        parts = []
        for _ in range(words):
            for _ in range(dice.integers(4, 9)):
                long = dice.uniform(0.06, 0.17)
                parts.append(
                    hiss(long, 2100, 7800)
                    * swell(
                        long, [(0, 0), (long * 0.3, dice.uniform(0.4, 1)), (long, 0.04)]
                    )
                )
                parts.append(np.zeros(int(dice.uniform(0.015, 0.06) * RATE)))
            parts.append(np.zeros(int(dice.uniform(0.22, 0.6) * RATE)))
        return np.concatenate(parts)[:, None]

    def ticks(seconds: float) -> np.ndarray:
        """A small mantel clock that you notice for a while, and then do not."""
        body = np.zeros(int(seconds * RATE))
        tick, tock = knock(((2350, 0.6), (3720, 0.3), (980, 0.4)), 0.011), knock(
            ((1840, 0.6), (3010, 0.25), (760, 0.45)), 0.014
        )
        for i in range(int(seconds) - 1):
            sound, first = (tick, tock)[i % 2], int(i * RATE)
            body[first : first + len(sound)] += sound
        return (
            body * swell(seconds, [(0, 0), (4, 1), (seconds - 5, 1), (seconds - 1, 0)])
        )[:, None]

    def walk(steps: int) -> np.ndarray:
        """Soft shoes on old boards, coming a little nearer and going away."""
        body = np.zeros(int((steps * 0.72 + 1) * RATE))
        for i in range(steps):
            first = int((i * 0.72 + dice.uniform(-0.03, 0.03) + 0.05) * RATE)
            for sound, after, gain in (
                (knock(((92, 1), (151, 0.5), (228, 0.2)), 0.045), 0, 1),
                (
                    hiss(0.09, 300, 1700)
                    * swell(0.09, [(0, 0), (0.02, 0.25), (0.09, 0)]),
                    0.1,
                    0.8,
                ),
            ):
                at = first + int(after * RATE)
                body[at : at + len(sound)] += (
                    sound * gain * (0.35 + 0.65 * np.sin(np.pi * (i + 0.5) / steps))
                )
        return body[:, None]

    def hoot() -> np.ndarray:
        """A tawny owl far off: one call, a wait, then the long wavering one."""

        def call(long: float, waver: float) -> np.ndarray:
            at = np.arange(int(long * RATE)) / RATE
            pitch = (
                760
                + 40 * np.sin(np.pi * at / long)
                + waver * 16 * np.sin(2 * np.pi * 11 * at)
            )
            turn = 2 * np.pi * np.cumsum(pitch) / RATE
            voice = np.sin(turn) + 0.16 * np.sin(2 * turn) + 0.05 * np.sin(3 * turn)
            return (
                voice
                * swell(long, [(0, 0), (long * 0.22, 1), (long * 0.7, 0.8), (long, 0)])
                * (1 - waver * 0.4 * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * at)))
            )

        return np.concatenate(
            [
                call(0.75, 0),
                np.zeros(int(2.6 * RATE)),
                call(0.18, 0),
                np.zeros(int(0.3 * RATE)),
                call(1.5, 1),
            ]
        )[:, None]

    def fire(seconds: float) -> np.ndarray:
        size = int(seconds * RATE)
        body = (
            hiss(seconds, 90, 420)
            * 0.34
            * (
                0.75
                + 0.25
                * np.interp(
                    np.arange(size), np.linspace(0, size, 90), dice.uniform(-1, 1, 90)
                )
            )
        )
        for _ in range(int(seconds * 5)):
            long = dice.uniform(0.003, 0.016)
            pop = (
                hiss(long, dice.uniform(700, 2200), 7500)
                * np.exp(-np.linspace(0, 6, int(long * RATE)))
                * dice.uniform(0.06, 1) ** 2.4
            )
            first = dice.integers(0, size - len(pop))
            body[first : first + len(pop)] += pop
        return body[:, None]

    def gusts(seconds: float) -> np.ndarray:
        """Wind heard through old window lead."""
        size = int(seconds * RATE)
        slow = lambda count: np.interp(
            np.arange(size), np.linspace(0, size, count), dice.uniform(0, 1, count)
        )
        whistle = hiss(seconds, 480, 620) * slow(9) ** 3 * 0.3
        return (hiss(seconds, 110, 380) * (0.2 + 0.8 * slow(12) ** 1.6) + whistle)[
            :, None
        ]

    if source.name != "sounds-only":
        for name in LIBRARY_MUSIC:
            write(f"library/{name}", level(read(source / f"{name}.mp3", 2), -24), 96000)
    room = lambda sound, above=4200, wet=0.3: through_stone(sound, above, wet, 1.3)
    # Each loop is a different length, so the same two sounds seldom meet twice in the same way.
    loops = {
        "pages": level(
            scattered(
                73,
                [
                    (room(leaf(), 6500), 6, 0.8),
                    (room(leaf(), 6500), 8.2, 0.55),
                    (room(leaf(), 6500), 34, 0.7),
                    (room(leaf(), 6500), 58, 0.9),
                ],
            ),
            -35,
            0.3,
        ),
        "quill": level(
            scattered(
                61,
                [
                    (room(writing(4), 6500, 0.2), 9, 0.8),
                    (room(writing(6), 6500, 0.2), 36, 0.7),
                ],
            ),
            -39,
            0.22,
        ),
        "timepiece": level(scattered(89, [(room(ticks(22), 5200), 14, 1)]), -40, 0.2),
        "footsteps": level(
            scattered(
                97,
                [
                    (room(walk(9), 1500, 0.5), 21, 0.9),
                    (room(walk(6), 1500, 0.5), 70, 0.6),
                ],
            ),
            -36,
            0.3,
        ),
        "embers": level(looped(fire(46), 0, 43, 3), -34, 0.4),
        "owl": level(
            scattered(
                83,
                [
                    (room(hoot(), 1500, 0.6), 17, 0.8),
                    (room(hoot(), 1500, 0.6), 61, 0.45),
                ],
            ),
            -37,
            0.2,
        ),
        "eaves": level(looped(gusts(58), 0, 53, 5), -37, 0.35),
    }
    for name, body in loops.items():
        write(f"library/{name}", np.concatenate([body, body[:RATE]]), 48000)


NEXUS_MUSIC = {
    "numinous-shine": 96000,
    "northern-glade": 80000,
    "infinite-perspective": 80000,
    "deliberate-thought": 96000,
    "aretes": 96000,
    "dreams-become-real": 64000,
    "winter-reflections": 96000,
    "soaring": 72000,
}


def nexus(source: Path) -> None:
    """The laboratory's sounds, made here from sine waves and noise like the library's. The longer pieces of music get fewer bits, to keep every file light."""
    dice = np.random.default_rng(2029)

    def tone(
        long: float, start: float, end: float, fall: float, colour: float = 0.0
    ) -> np.ndarray:
        """One note gliding from `start` to `end` hertz and dying away."""
        at = np.arange(int(long * RATE)) / RATE
        turn = 2 * np.pi * np.cumsum(start + (end - start) * at / long) / RATE
        return (
            (np.sin(turn) + colour * np.sin(2 * turn))
            * np.minimum(at / 0.006, 1)
            * np.exp(-at / fall)
            * np.minimum((long - at) / 0.02, 1)
        )[:, None]

    def join(*parts: np.ndarray | float) -> np.ndarray:
        """Sounds one after another; a number is a rest in seconds."""
        return np.concatenate(
            [
                np.zeros((int(part * RATE), 1)) if isinstance(part, float) else part
                for part in parts
            ]
        )

    def water(seconds: float) -> np.ndarray:
        body = np.zeros((int(seconds * RATE), 1))
        for _ in range(int(seconds * 7)):
            low = dice.uniform(260, 720)
            drop = (
                tone(dice.uniform(0.07, 0.2), low, low * dice.uniform(1.15, 1.7), 0.05)
                * dice.uniform(0.1, 1) ** 2
            )
            first = dice.integers(0, len(body) - len(drop))
            body[first : first + len(drop)] += drop
        hertz = np.fft.rfftfreq(len(body), 1 / RATE)
        hush = np.fft.irfft(
            np.fft.rfft(dice.normal(size=len(body)))
            / (1 + (hertz / 420) ** 4)
            * (hertz > 90),
            n=len(body),
        )
        return body + (hush / np.abs(hush).max() * 0.25)[:, None]

    def hum(seconds: float) -> np.ndarray:
        """Old instruments, warm and very quiet. Whole numbers of turns, so the loop has no seam."""
        at = np.arange(int(seconds * RATE)) / RATE
        whole = lambda pitch: round(pitch * seconds) / seconds
        return sum(
            gain
            * np.sin(2 * np.pi * whole(pitch) * at)
            * (0.7 + 0.3 * np.sin(2 * np.pi * turns * at / seconds))
            for pitch, gain, turns in (
                (110, 1, 3),
                (110.4, 0.6, 5),
                (165, 0.4, 7),
                (220.3, 0.22, 4),
            )
        )[:, None]

    def typing(strokes: int) -> np.ndarray:
        parts = []
        for _ in range(strokes):
            tap = dice.normal(size=int(0.022 * RATE)) * np.exp(
                -np.linspace(0, 7, int(0.022 * RATE))
            )
            parts += [
                (tap * dice.uniform(0.4, 1))[:, None],
                float(dice.choice([0.07, 0.1, 0.14, 0.32], p=[0.4, 0.3, 0.2, 0.1])),
            ]
        return join(*parts)

    croak = lambda pitch: join(
        *[
            part
            for _ in range(9)
            for part in (tone(0.03, pitch, pitch * 0.86, 0.014, 0.6), 0.012)
        ]
    )
    chime = lambda *notes: scattered(
        4,
        [
            (tone(1.8, note, note, 0.55, 0.18), i * 0.42, 0.9 - i * 0.12)
            for i, note in enumerate(notes)
        ],
    )

    if source.name != "sounds-only":
        for name, bits in NEXUS_MUSIC.items():
            write(f"nexus/{name}", level(read(source / f"{name}.mp3", 2), -24), bits)
    cave = lambda sound, above=5200, wet=0.45: through_stone(sound, above, wet, 2.2)
    loops = {
        "ripples": level(looped(water(52), 0, 47, 4), -38, 0.3),
        "hum": level(hum(53), -43, 0.1),
        "keys": level(
            scattered(
                59,
                [
                    (cave(typing(26), 3600, 0.15), 6, 0.8),
                    (cave(typing(15), 3600, 0.15), 37, 0.65),
                ],
            ),
            -42,
            0.2,
        ),
        "chirrup": level(
            scattered(
                79,
                [
                    (
                        cave(
                            join(
                                tone(0.12, 880, 1180, 0.09),
                                0.06,
                                tone(0.16, 1180, 990, 0.1),
                            ),
                            4200,
                            0.3,
                        ),
                        18,
                        0.8,
                    ),
                    (
                        cave(
                            join(
                                tone(0.1, 740, 760, 0.08),
                                0.05,
                                tone(0.1, 880, 900, 0.08),
                                0.05,
                                tone(0.2, 1100, 1240, 0.12),
                            ),
                            4200,
                            0.3,
                        ),
                        57,
                        0.7,
                    ),
                ],
            ),
            -40,
            0.2,
        ),
        "drips": level(
            scattered(
                67,
                [
                    (cave(tone(0.14, 900, 1500, 0.04)), at, gain)
                    for at, gain in (
                        (3, 0.8),
                        (11.5, 0.5),
                        (12.1, 0.3),
                        (27, 0.9),
                        (41, 0.55),
                        (52.4, 0.7),
                    )
                ],
            ),
            -39,
            0.25,
        ),
        "frogs": level(
            scattered(
                71,
                [
                    (cave(croak(310), 2600, 0.3), at, gain)
                    for at, gain in ((7, 0.8), (8.1, 0.7), (33, 0.6))
                ]
                + [
                    (cave(croak(240), 2600, 0.3), at, gain)
                    for at, gain in ((9.6, 0.5), (34.4, 0.7), (58, 0.5))
                ],
            ),
            -40,
            0.22,
        ),
        "chimes": level(
            scattered(
                101,
                [
                    (cave(chime(587.3, 740, 880)), 14, 0.7),
                    (cave(chime(880, 659.3)), 49, 0.6),
                    (cave(chime(493.9, 587.3, 880)), 82, 0.6),
                ],
            ),
            -41,
            0.2,
        ),
    }
    for name, body in loops.items():
        write(f"nexus/{name}", np.concatenate([body, body[:RATE]]), 48000)


FOREST_CHORDS = {
    "D": "D3 A3 D4 F#4 A4",
    "G": "G2 D3 G3 B3 D4",
    "A": "A2 E3 A3 C#4 E4",
    "Bm": "B2 F#3 B3 D4 F#4",
    "Em": "E2 B2 E3 G3 B3",
    "C": "C3 G3 C4 E4 G4",
    "Am": "A2 E3 A3 C4 E4",
    "F": "F2 C3 F3 A3 C4",
    "Dm": "D3 A3 D4 F4 A4",
    "E": "E2 B2 E3 G#3 B3",
    "D7": "D3 A3 C4 F#4 A4",
}
HILL_CHORDS = {
    "F": "F2 C3 F3 A3 C4 F4",
    "Bb": "Bb2 F3 Bb3 D4 F4 Bb4",
    "C": "C3 G3 C4 E4 G4 C5",
    "Dm": "D3 A3 D4 F4 A4 D5",
    "Gm": "G2 D3 G3 Bb3 D4 G4",
    "Am": "A2 E3 A3 C4 E4 A4",
    "Eb": "Eb3 Bb3 Eb4 G4 Bb4 Eb5",
    "Cm": "C3 G3 C4 Eb4 G4 C5",
    "Ab": "Ab2 Eb3 Ab3 C4 Eb4 Ab4",
    "D": "D3 A3 D4 F#4 A4 D5",
    "G": "G2 D3 G3 B3 D4 G4",
}


def band(dice: np.random.Generator, shapes: dict[str, str]) -> SimpleNamespace:
    """Instruments made here from plucked noise and sine waves, and somewhere for them to play. Nothing is sampled."""
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

    def pitch(note: str) -> float:
        return 440 * 2 ** (
            (
                names[note[0]]
                + ("#" in note)
                - ("b" in note)
                + 12 * (int(note[-1]) + 1)
                - 69
            )
            / 12
        )

    def fall(long: float, half: float) -> np.ndarray:
        return np.exp(-np.arange(int(long * RATE)) / RATE / half)

    def guitar(hertz: float, long: float) -> np.ndarray:
        """A plucked string: a burst of noise going round and round, a little softer each time."""
        size = int(RATE / hertz - 0.5)
        turn = dice.uniform(-1, 1, size)
        for _ in range(5):
            turn = (turn + np.roll(turn, 1)) / 2
        turn = turn - np.roll(turn, int(size * 0.18))
        rounds = []
        for _ in range(int(long * RATE / size) + 1):
            rounds.append(turn)
            turn = (0.5 * turn + 0.5 * np.roll(turn, 1)) * 0.9975
        out = np.concatenate(rounds)[: int(long * RATE)]
        # Which whole number of samples a turn takes sets the tuning, so the rest is made up by reading a little faster.
        true = RATE / (size + 0.5) / hertz
        return (
            np.interp(np.arange(0, len(out), 1 / true), np.arange(len(out)), out)[
                : int(long * RATE)
            ]
            * 1.6
        )

    def tones(
        hertz: float,
        long: float,
        parts: list[tuple[float, float, float]],
        attack: float,
    ) -> np.ndarray:
        at = np.arange(int(long * RATE)) / RATE
        return sum(
            gain * np.sin(2 * np.pi * hertz * times * at) * np.exp(-at / half)
            for times, gain, half in parts
            if hertz * times < 9000
        ) * np.minimum(at / attack, 1)

    def musicbox(hertz: float, long: float) -> np.ndarray:
        return tones(
            hertz,
            max(long, 2.6),
            [
                (1, 0.5, 0.95),
                (2, 0.1, 0.5),
                (3.01, 0.13, 0.3),
                (5.4, 0.07, 0.09),
                (8.9, 0.03, 0.04),
            ],
            0.002,
        )

    def piano(hertz: float, long: float) -> np.ndarray:
        warm = min(1.0, 330 / hertz)
        return tones(
            hertz,
            max(long, 2.4),
            [
                (n * (1 + 0.0004 * n * n), 0.5 / n**1.7, (1.7 * warm + 0.25) / n**0.55)
                for n in range(1, 8)
            ],
            0.007,
        )

    def strings(hertz: float, long: float) -> np.ndarray:
        long += 0.7
        at = np.arange(int(long * RATE)) / RATE
        body = np.zeros(len(at))
        for off, pace in ((-0.0024, 4.7), (0.0003, 5.2), (0.0027, 5.6)):
            sway = (
                np.cumsum(
                    hertz
                    * (
                        1
                        + off
                        + 0.0028
                        * np.sin(2 * np.pi * pace * at + pace)
                        * np.minimum(at / 0.8, 1)
                    )
                )
                / RATE
            )
            body += sum(
                np.sin(2 * np.pi * n * sway) / n**1.75
                for n in range(1, 9)
                if hertz * n < 6000
            )
        return (
            body * 0.12 * np.minimum(at / 0.42, 1) * np.minimum((long - at) / 0.65, 1)
        )

    def harp(hertz: float, long: float) -> np.ndarray:
        """A soft pluck with a long, round ring."""
        ring = max(long, 3.2)
        return guitar(hertz, ring) * 0.3 * fall(ring, 0.8) + tones(
            hertz,
            ring,
            [(1, 0.42, 1.5), (2, 0.2, 0.8), (3, 0.07, 0.4), (4, 0.03, 0.2)],
            0.004,
        )

    def bell(hertz: float, long: float) -> np.ndarray:
        """A small cast bell: the hum below, the strike note, and the minor third that makes it a bell."""
        return tones(
            hertz,
            max(long, 4.5),
            [
                (0.5, 0.2, 2.6),
                (1, 0.4, 1.7),
                (1.19, 0.15, 1.2),
                (1.5, 0.08, 0.8),
                (2, 0.2, 0.9),
                (2.74, 0.08, 0.35),
                (3.76, 0.05, 0.16),
                (5.4, 0.03, 0.07),
            ],
            0.003,
        )

    players = {
        "guitar": (guitar, 0.42),
        "box": (musicbox, 0.62),
        "piano": (piano, 0.55),
        "strings": (strings, 0.68),
        "harp": (harp, 0.4),
        "bell": (bell, 0.64),
    }

    def play(
        beat: float, parts: list[tuple[str, float, float, list[tuple[str, float]]]]
    ) -> np.ndarray:
        """Each part is (player, first beat, loudness, notes); a note is (pitches, beats), "-" is a rest and "D4+A4" is sounded together."""
        ends = max(
            first + sum(beats for _, beats in notes) for _, first, _, notes in parts
        )
        out = np.zeros((int((ends * beat + 5) * RATE), 2))
        for player, first, loud, notes in parts:
            make, side = players[player]
            at = first
            for what, beats in notes:
                if what != "-":
                    for i, note in enumerate(what.split("+")):
                        ring = (
                            beats * beat
                            if player == "strings"
                            else max(beats * beat * 1.5, 1.7)
                        )
                        sound = (
                            make(pitch(note), ring) * loud * dice.uniform(0.82, 1.08)
                        )
                        start = int(
                            (
                                at * beat
                                + (
                                    0
                                    if player == "strings"
                                    else abs(dice.normal(0, 0.006)) + i * 0.016
                                )
                            )
                            * RATE
                        )
                        sound = sound[: len(out) - start]
                        out[start : start + len(sound)] += sound[:, None] * [
                            1 - side * 0.8,
                            0.2 + side * 0.8,
                        ]
                at += beats
        size = len(out) + 3 * RATE
        at = np.arange(3 * RATE) / RATE
        for ear in (0, 1):
            echo = (
                np.random.default_rng(40 + ear).normal(size=len(at))
                * np.exp(-at / 0.42)
                * np.minimum(at / 0.012, 1)
            )
            hertz = np.fft.rfftfreq(size, 1 / RATE)
            wet = np.fft.irfft(
                np.fft.rfft(out[:, ear], n=size)
                * np.fft.rfft(echo / np.sqrt((echo**2).sum()), n=size)
                / (1 + (hertz / 3000) ** 2),
                n=size,
            )
            out[:, ear] = out[:, ear] * 0.85 + wet[: len(out)] * 0.3
        out[-3 * RATE :] *= np.linspace(1, 0, 3 * RATE)[:, None] ** 2
        return without_rumble(out, 60)

    def tune(line: str) -> list[tuple[str, float]]:
        """ "D5:2 E5 -:1.5": a pitch and its beats, one beat if not said."""
        return [
            (word.split(":")[0], float(word.split(":")[1]) if ":" in word else 1.0)
            for word in line.split()
        ]

    def picked(chords: str, pattern: str, step: float) -> list[tuple[str, float]]:
        """Broken chords. A digit in the pattern is a string of the chord, lowest first; a dot is a rest."""
        return [
            ("-" if digit == "." else shapes[chord].split()[int(digit)], step)
            for chord in chords.split()
            for digit in pattern
        ]

    return SimpleNamespace(play=play, tune=tune, picked=picked, bell=bell, pitch=pitch)


def air(dice: np.random.Generator) -> SimpleNamespace:
    """What outdoor sounds are made of."""

    def noise(seconds: float, low: float, high: float) -> np.ndarray:
        hertz = np.fft.rfftfreq(int(seconds * RATE), 1 / RATE)
        body = np.fft.irfft(
            np.fft.rfft(dice.normal(size=int(seconds * RATE)))
            * (hertz > low)
            / (1 + (hertz / high) ** 4),
            n=int(seconds * RATE),
        )
        return (body / np.abs(body).max())[:, None]

    def swell(seconds: float, turns: tuple[int, ...]) -> np.ndarray:
        at = np.linspace(0, 2 * np.pi, int(seconds * RATE))
        return (0.55 + sum(np.sin(at * n + n) for n in turns) * 0.45 / len(turns))[
            :, None
        ]

    def call(
        notes: list[tuple[float, float, float]], colour: float = 0.12
    ) -> np.ndarray:
        parts = []
        for start, end, long in notes:
            at = np.arange(int(long * RATE)) / RATE
            turn = 2 * np.pi * np.cumsum(start + (end - start) * at / long) / RATE
            parts.append(
                (np.sin(turn) + colour * np.sin(2 * turn))
                * np.sin(np.pi * at / long) ** 0.7
                if start
                else np.zeros(len(at))
            )
        return np.concatenate(parts)[:, None]

    return SimpleNamespace(noise=noise, swell=swell, call=call)


def woods(_: Path) -> None:
    """The Storykeeper's Locket: five short pieces written for the Blog page and played on instruments made here from plucked noise and sine waves, with the sounds of the clearing. Nothing is sampled."""
    dice = np.random.default_rng(2030)
    here, wild = band(dice, FOREST_CHORDS), air(dice)
    play, tune, picked, noise, swell, call = (
        here.play,
        here.tune,
        here.picked,
        wild.noise,
        wild.swell,
        wild.call,
    )

    morning = "D G D A D G A D Bm G D A Bm G A D"
    hum = tune(
        "F#5:2 A5 B5:2 A5 F#5:2 E5 E5:3 F#5:2 A5 B5:2 D6 A5:1.5 G5:.5 E5 D5:3 D5:2 F#5 G5:2 B5 A5:2 F#5 E5:3 D5:2 F#5 G5:2 E5 C#5 D5 E5 D5:3"
    )
    low = tune(
        "F#4:3 G4:3 A4:3 E4:3 F#4:3 G4:3 E4:3 D4:3 D4:3 D4:3 F#4:3 E4:3 D4:3 B3:3 C#4:3 D4:3"
    )
    walk = "G C G D7 Em C D7 G Em Bm C G C G D7 G"
    stroll = tune(
        "D5 B4 G4:1.5 A4:.5 E5 C5 G4:2 B4 D5 G5:1.5 F#5:.5 A5:3 -:1 G5 E5 B4:2 E5 D5 C5:1.5 E5:.5 D5 C5 A4 F#4 G4:3 -:1 G4 B4 E5:2 D5 B4 F#4:2 E4 G4 C5 E5 D5:3 -:1 E5 G5 E5:1.5 C5:.5 D5 B4 G4:2 A4 C5 D5 F#4 G4:4"
    )
    dusk = "Am F C G Am F G Am F G C Am Dm Am E Am"
    lamp = tune(
        "E5:2 D5 C5:3 E5:2 G5 D5:3 C5:2 E5 A5:2 G5 G5:2 D5 E5:3 F5:2 A5 G5:2 F5 E5:2 D5 C5:3 D5:2 F5 E5:2 C5 B4:2 G#4 A4:3"
    )
    late = "Em C G D Em C Am Em"
    owls = tune("B4:2 E5 G5:2 E5 D5:3 F#5:2 E5 E5:2 B4 C5:2 E5 C5:2 A4 B4:3")
    fox = tune(
        "D5 F5:.5 E5:.5 D5 A4 C5 D5:.5 C5:.5 A4:2 G4 A4:.5 C5:.5 D5 F5 E5 C5 A4:2 D5 F5:.5 G5:.5 A5 G5 F5 E5:.5 D5:.5 C5:2 A4 C5 G4 E4 D4:4"
    )
    pieces = {
        "first-light": play(
            60 / 104,
            [
                (
                    "guitar",
                    0,
                    0.75,
                    picked(morning, "012321", 0.5) * 2 + tune("D3+A3+D4+F#4:3"),
                ),
                ("box", 12, 0.5, tune("A5:3 B5:3 F#5:3 E5:3 -:12")),
                ("box", 48, 0.62, hum),
                ("strings", 48, 0.4, low),
                ("piano", 24, 0.5, tune("F#4+A4:3 G4+B4:3 F#4+A4:3 E4+A4:3 -:12")),
            ],
        ),
        "the-long-shelf": play(
            60 / 96,
            [
                (
                    "guitar",
                    0,
                    0.75,
                    picked(walk, "02314231", 0.5) * 2 + tune("G2+D3+G3+B3:4"),
                ),
                ("piano", 0, 0.62, stroll),
                ("piano", 64, 0.5, stroll),
                ("box", 96, 0.3, stroll[len(stroll) // 2 :]),
                (
                    "strings",
                    64,
                    0.34,
                    [
                        (note, 4.0)
                        for note in "B3+D4 C4+E4 B3+D4 A3+D4 B3+E4 C4+E4 A3+D4 B3+D4 B3+E4 B3+D4 C4+E4 B3+D4 C4+E4 B3+D4 A3+C4 B3+D4".split()
                    ],
                ),
            ],
        ),
        "lanterns-up": play(
            60 / 108,
            [
                (
                    "guitar",
                    0,
                    0.78,
                    picked(dusk, "013243", 0.5) * 2 + tune("A2+E3+A3+C4+E4:3"),
                ),
                ("strings", 0, 0.32, tune("-:24 C4+E4:3 F4+A4:3 B3+D4:3 A3+C4:3 -:12")),
                ("strings", 48, 0.6, lamp),
            ],
        ),
        "embers-and-owls": play(
            60 / 66,
            [
                (
                    "piano",
                    0,
                    0.6,
                    picked(late, "0243.2", 0.5) * 3 + tune("E2+B2+E3+G3:3"),
                ),
                (
                    "strings",
                    0,
                    0.28,
                    [
                        (note, 3.0)
                        for note in "G3+B3 G3+C4 G3+B3 F#3+A3 G3+B3 E3+G3 E3+A3 G3+B3".split()
                    ]
                    * 3,
                ),
                ("box", 12, 0.26, tune("B5:3 G5:3 A5:3")),
                ("box", 24, 0.5, owls),
                ("strings", 48, 0.36, owls),
            ],
        ),
        "a-story-for-the-fox": play(
            60 / 112,
            [
                (
                    "guitar",
                    0,
                    0.8,
                    (picked("Dm C Dm Am Dm F C Dm", "01324231", 0.5)) * 4
                    + tune("D3+A3+D4+F4:4"),
                ),
                ("piano", 32, 0.5, fox),
                ("box", 64, 0.5, fox),
                (
                    "strings",
                    64,
                    0.32,
                    [
                        (note, 4.0)
                        for note in "F4+A4 E4+G4 F4+A4 C4+E4 F4+A4 A3+C4 E4+G4 D4+F4".split()
                    ],
                ),
                ("piano", 96, 0.55, fox),
                ("strings", 96, 0.34, tune("A4:4 G4:4 F4:4 E4:4 F4:4 A4:4 G4:4 D4:4")),
            ],
        ),
    }
    for name, data in pieces.items():
        write(f"woods/{name}", level(data, -24), 80000)

    def campfire(seconds: float) -> np.ndarray:
        body = noise(seconds, 60, 420) * 0.32 * swell(seconds, (5, 11, 17))
        for _ in range(int(seconds * 8)):
            size = int(dice.uniform(0.002, 0.018) * RATE)
            snap = (
                dice.normal(size=size)
                * np.exp(-np.linspace(0, 6, size))
                * dice.uniform(0.08, 1) ** 2.4
            )
            first = dice.integers(0, len(body) - size)
            body[first : first + size, 0] += snap
        return body

    crickets = (
        noise(47, 4200, 5200)
        * np.maximum(np.sin(2 * np.pi * 21 * np.arange(int(47 * RATE)) / RATE), 0)[
            :, None
        ]
        ** 2
        * np.clip(swell(47, (9, 14, 23)), 0, 1) ** 2
    )
    far = lambda sound, above=3200, wet=0.5: through_stone(sound, above, wet, 1.8)
    thrush = lambda: far(
        call(
            [
                (
                    (
                        dice.uniform(2100, 2900),
                        dice.uniform(2300, 3300),
                        dice.uniform(0.07, 0.17),
                    )
                    if i % 2 == 0
                    else (0, 0, dice.uniform(0.04, 0.12))
                )
                for i in range(9)
            ]
        )
    )
    owl = lambda: far(
        call(
            [
                (390, 372, 0.42),
                (0, 0, 0.55),
                (385, 392, 0.13),
                (0, 0, 0.1),
                (392, 350, 0.75),
            ],
            0.2,
        ),
        1300,
        0.6,
    )
    loops = {
        "campfire": level(looped(campfire(50), 0, 45, 4), -35, 0.4),
        "brook": level(
            looped(
                noise(56, 300, 1500) * swell(56, (13, 29, 41))
                + noise(56, 120, 500) * 0.8,
                0,
                51,
                4,
            ),
            -41,
            0.25,
        ),
        "boughs": level(
            looped(
                noise(66, 90, 620) * np.clip(swell(66, (3, 7, 11)), 0.05, 1), 0, 61, 5
            ),
            -39,
            0.3,
        ),
        "thrush": level(
            scattered(
                83,
                [
                    (thrush(), at, gain)
                    for at, gain in (
                        (4, 0.8),
                        (6.3, 0.6),
                        (21, 0.7),
                        (38, 0.5),
                        (40.2, 0.8),
                        (63, 0.6),
                    )
                ],
            ),
            -39,
            0.2,
        ),
        "tawny": level(
            scattered(
                97,
                [(owl(), at, gain) for at, gain in ((13, 0.8), (52, 0.45), (74, 0.65))],
            ),
            -38,
            0.2,
        ),
        "nightsong": level(looped(crickets, 0, 43, 3), -43, 0.15),
    }
    for name, body in loops.items():
        write(f"woods/{name}", np.concatenate([body, body[:RATE]]), 48000)


def signal(_: Path) -> None:
    """The Messenger's Chime: five short pieces written for the Contact page, for bells, harp, piano and strings, with the sounds of the hill."""
    dice = np.random.default_rng(2031)
    here, wild = band(dice, HILL_CHORDS), air(dice)
    play, tune, picked, noise, swell, call = (
        here.play,
        here.tune,
        here.picked,
        wild.noise,
        wild.swell,
        wild.call,
    )

    def bars(line: str, beats: float) -> list[tuple[str, float]]:
        """A tune with its bar lines, so a miscounted bar is found here and not by ear."""
        for i, bar in enumerate(line.split("|")):
            long = sum(length for _, length in tune(bar))
            assert (
                abs(long - beats) < 1e-9
            ), f"bar {i + 1} ({bar.strip()}) has {long} beats, not {beats}"
        return tune(line.replace("|", " "))

    def held(line: str, beats: float) -> list[tuple[str, float]]:
        return [(chord, beats) for chord in line.split()]

    letter = "F C Dm Bb F Gm C F Dm Am Bb F Gm C F F"
    opened = bars(
        "A4 C5 F5 | E5:2 C5 | D5 F5 A5 | F5:3 | C5 F5 A5 | Bb5:2 G5 | E5 G5:1.5 E5:.5 | F5:3 | A5:2 F5 | E5:2 C5 | D5 Bb4 D5 | C5:3 | Bb4 D5 G5 | E5:2 G5 | F5:3 | -:3",
        3,
    )
    wings = "Bb F Gm Eb Bb F Eb F Gm Dm Eb Bb Cm F Bb Bb"
    flight = bars(
        "F5:1.5 D5:.5 F5 Bb5 | A5:2 F5:2 | G5:1.5 D5:.5 G5 Bb5 | G5:3 -:1 | F5:1.5 D5:.5 F5 Bb5 | C6:2 A5:2 | Bb5 G5 Eb5 G5 | F5:3 -:1 | D5 G5 Bb5:2 | A5 F5 D5:2 | Eb5 G5 Bb5 G5 | F5:3 D5 | Eb5 G5 C6 G5 | A5:2 C6 A5 | Bb5:4 | -:4",
        4,
    )
    answer = "Gm Eb Bb F Gm Eb F Dm Eb F Gm Bb Cm D Gm Gm"
    lamps = bars(
        "D5:2 G5 A5 | Bb5:3 G5 | F5:2 D5 F5 | C5:4 | D5:2 G5 A5 | Bb5:2 Eb5:2 | A5:2 G5 F5 | D5:4 | G5:2 Bb5:2 | A5:2 C6 A5 | Bb5 A5 G5:2 | F5:3 D5 | Eb5:2 G5:2 | F#5:2 A5:2 | G5:4 | -:4",
        4,
    )
    watch = "Cm Ab Eb Bb Cm Ab Gm Cm"
    beacon = bars(
        "G5:3 Eb5 | C5:2 Eb5:2 | G5:2 Bb5:2 | F5:4 | Eb5:2 G5 C6 | Ab5:3 G5 | D5:2 Bb4:2 | C5:4",
        4,
    )
    beyond = "F Am Bb F Dm Am Gm C F Am Bb Gm Bb C F F"
    path = bars(
        "C5 F5 A5:2 | G5:1.5 E5:.5 C5:2 | D5 F5 Bb5 A5 | F5:3 -:1 | A5 F5 D5:2 | E5 C5 A4:2 | Bb4 D5 G5 F5 | E5:3 -:1 | C5 F5 A5:2 | C6:1.5 A5:.5 E5:2 | D5 F5 Bb5 D6 | Bb5:2 G5:2 | F5 G5 A5 Bb5 | G5:2 E5 C5 | F5:4 | -:4",
        4,
    )
    pieces = {
        "the-first-letter": play(
            60 / 92,
            [
                (
                    "harp",
                    0,
                    0.6,
                    picked(letter, "012345", 0.5) * 3 + tune("F2+C3+F3+A3+C4:3"),
                ),
                ("bell", 0, 0.34, held("F5 - A5 - C6 - G5 -", 3)),
                ("piano", 48, 0.62, opened),
                (
                    "strings",
                    48,
                    0.2,
                    held(
                        "A3+C4 G3+C4 F3+A3 F3+Bb3 A3+C4 G3+Bb3 G3+C4 F3+A3 F3+A3 E3+A3 F3+Bb3 F3+A3 G3+Bb3 G3+C4 F3+A3 F3+A3",
                        3,
                    ),
                ),
                ("bell", 96, 0.36, opened),
                (
                    "strings",
                    96,
                    0.34,
                    held("F4 E4 D4 D4 C4 D4 E4 F4 F4 E4 D4 C4 D4 E4 F4 F4", 3),
                ),
            ],
        ),
        "wings-over-the-hill": play(
            60 / 116,
            [
                (
                    "harp",
                    0,
                    0.62,
                    picked(wings, "02413524", 0.5) * 3 + tune("Bb2+F3+Bb3+D4+F4:4"),
                ),
                (
                    "piano",
                    0,
                    0.5,
                    held("Bb4+D5 A4+C5 Bb4+D5 G4+Bb4 Bb4+D5 A4+C5 G4+Bb4 A4+C5", 4),
                ),
                ("bell", 32, 0.3, held("G5 D5 Eb5 F5 C6 A5 Bb5 -", 4)),
                ("piano", 64, 0.66, flight),
                (
                    "strings",
                    64,
                    0.24,
                    held(
                        "D4+F4 C4+F4 D4+G4 Bb3+Eb4 D4+F4 C4+F4 Bb3+Eb4 C4+F4 D4+G4 D4+F4 Bb3+Eb4 D4+F4 C4+Eb4 C4+F4 D4+F4 D4+F4",
                        4,
                    ),
                ),
                ("strings", 128, 0.4, flight),
                ("bell", 128, 0.26, flight),
            ],
        ),
        "the-hills-answer": play(
            60 / 92,
            [
                (
                    "harp",
                    0,
                    0.6,
                    picked(answer, "0135.421", 0.5) * 2 + tune("G2+D3+G3+Bb3+D4:4"),
                ),
                ("strings", 0, 0.5, lamps),
                ("bell", 16, 0.28, held("G5 Bb4 A4 D5 -  F5 D5 - G4 A4 G5 -", 4)),
                ("bell", 64, 0.4, lamps),
                (
                    "strings",
                    64,
                    0.32,
                    held(
                        "Bb3+D4 G3+Eb4 Bb3+D4 A3+C4 Bb3+D4 G3+Eb4 A3+C4 A3+D4 G3+Eb4 A3+C4 Bb3+D4 Bb3+D4 G3+Eb4 A3+D4 Bb3+D4 Bb3+D4",
                        4,
                    ),
                ),
                ("piano", 66, 0.3, lamps),
            ],
        ),
        "the-long-watch": play(
            60 / 66,
            [
                (
                    "piano",
                    0,
                    0.52,
                    picked(watch, "0243.3.2", 0.5) * 3 + tune("C3+G3+C4+Eb4:4"),
                ),
                (
                    "strings",
                    0,
                    0.22,
                    held("Eb4+G4 C4+Eb4 Bb3+Eb4 Bb3+D4 Eb4+G4 C4+Eb4 Bb3+D4 C4+Eb4", 4)
                    * 3,
                ),
                ("bell", 0, 0.3, held("C5 - - - C5 - G4 -", 4)),
                ("bell", 32, 0.42, beacon),
                ("piano", 64, 0.46, beacon),
                ("bell", 66, 0.16, held("- - Bb5 - - - G5", 4)),
            ],
        ),
        "somewhere-beyond-the-hills": play(
            60 / 104,
            [
                (
                    "harp",
                    0,
                    0.6,
                    picked(beyond, "01235432", 0.5) * 3 + tune("F2+C3+F3+A3+C4:4"),
                ),
                (
                    "bell",
                    0,
                    0.32,
                    held("C6 - A5 - F5 - G5 E5 C6 - A5 - Bb5 G5 F5 -", 4),
                ),
                ("strings", 64, 0.52, path),
                (
                    "piano",
                    64,
                    0.24,
                    held("A4+C5 C5+E5 D5+F5 A4+C5 F4+A4 E4+A4 G4+Bb4 G4+C5", 4) * 2,
                ),
                ("piano", 128, 0.6, path),
                ("bell", 128, 0.24, path),
                (
                    "strings",
                    128,
                    0.28,
                    held(
                        "A3+F4 C4+E4 D4+F4 C4+F4 A3+D4 A3+C4 Bb3+D4 C4+E4 A3+F4 C4+E4 D4+F4 Bb3+D4 D4+F4 C4+E4 A3+F4 A3+F4",
                        4,
                    ),
                ),
            ],
        ),
    }
    for name, data in pieces.items():
        write(f"signal/{name}", level(data, -24), 80000)

    far = lambda sound, above=1500, wet=0.6: through_stone(sound, above, wet, 2.4)
    toll = lambda note: far(here.bell(here.pitch(note), 6)[:, None])
    coo = lambda: far(
        call(
            [
                (330, 372, 0.3),
                (0, 0, 0.07),
                (380, 420, 0.2),
                (430, 330, 0.62),
                (0, 0, 0.14),
                (352, 360, 0.2),
                (0, 0, 0.06),
                (365, 318, 0.4),
            ],
            0.3,
        ),
        1100,
        0.35,
    )
    # Cloth in the wind: a run of soft slaps, close together and then not.
    flap = lambda: np.concatenate(
        [
            noise(0.12, 90, 900)
            * np.exp(-np.linspace(0, 5, int(0.12 * RATE)))[:, None]
            * dice.uniform(0.3, 1)
            for _ in range(dice.integers(4, 9))
        ]
    )
    # The lamp's clockwork: a slow tick, and a small sigh of oil.
    tick = lambda: far(
        (
            noise(0.03, 900, 2600)
            * np.exp(-np.linspace(0, 8, int(0.03 * RATE)))[:, None]
        ),
        2600,
        0.4,
    )
    ticks = [(tick(), i * 1.5 + 0.2, 0.9 if i % 2 else 0.6) for i in range(26)]
    loops = {
        "hilltop": level(
            looped(
                noise(72, 70, 480) * np.clip(swell(72, (3, 5, 13)), 0.08, 1)
                + noise(72, 600, 1300) * 0.12 * np.clip(swell(72, (4, 9)), 0, 1),
                0,
                67,
                5,
            ),
            -38,
            0.3,
        ),
        "pigeons": level(
            scattered(
                89,
                [
                    (coo(), at, gain)
                    for at, gain in (
                        (5, 0.8),
                        (7.6, 0.6),
                        (31, 0.5),
                        (52, 0.8),
                        (54.4, 0.7),
                        (57, 0.4),
                    )
                ],
            ),
            -38,
            0.2,
        ),
        "belltower": level(
            scattered(
                103,
                [
                    (toll(note), at, gain)
                    for note, at, gain in (
                        ("F4", 9, 0.9),
                        ("C4", 11.6, 0.8),
                        ("D4", 14.2, 0.7),
                        ("F4", 58, 0.6),
                        ("A4", 60.6, 0.6),
                        ("C4", 63.2, 0.8),
                    )
                ],
            ),
            -37,
            0.25,
        ),
        "pennants": level(
            scattered(
                63,
                [
                    (flap(), at, gain)
                    for at, gain in (
                        (3, 0.7),
                        (4.1, 0.9),
                        (17, 0.5),
                        (29, 0.8),
                        (30.4, 1),
                        (31.3, 0.6),
                        (47, 0.7),
                    )
                ],
            ),
            -42,
            0.2,
        ),
        "lampgear": level(scattered(39, ticks), -45, 0.12),
    }
    for name, body in loops.items():
        write(f"signal/{name}", np.concatenate([body, body[:RATE]]), 48000)


if __name__ == "__main__":
    {
        "meadow": meadow,
        "castle": castle,
        "library": library,
        "nexus": nexus,
        "woods": woods,
        "signal": signal,
    }[sys.argv[1]](Path(sys.argv[2]))
