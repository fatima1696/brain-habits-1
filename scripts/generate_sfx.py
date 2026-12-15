import json
import wave
from pathlib import Path
import numpy as np

SR = 44100
SFX_DIR = Path("audio/sfx")


def write_wav(path: Path, samples: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    clipped = np.clip(samples, -0.98, 0.98)
    pcm = (clipped * 32767.0).astype(np.int16)
    stereo = np.column_stack([pcm, pcm]).flatten()
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())


def env_fade(n: int, attack=0.02, release=0.1) -> np.ndarray:
    e = np.ones(n, dtype=np.float64)
    a_n = max(1, int(attack * SR))
    r_n = max(1, int(release * SR))
    if a_n < n:
        e[:a_n] = np.linspace(0.0, 1.0, a_n)
    if r_n < n:
        e[-r_n:] = np.linspace(1.0, 0.0, r_n)
    return e


def make_ambient_pad(duration: float):
    t = np.linspace(0, duration, int(duration * SR), endpoint=False)
    # Warm editorial D-minor9 / F-maj7 ambient drone
    freqs = [146.83, 220.0, 261.63, 329.63]
    sig = np.zeros_like(t)
    for idx, f in enumerate(freqs):
        lfo = 0.7 + 0.3 * np.sin(2 * np.pi * (0.07 + idx * 0.02) * t + idx)
        sig += (0.25 / (idx + 1)) * lfo * np.sin(2 * np.pi * f * t)
    sig *= env_fade(len(t), attack=1.2, release=2.0) * 0.35
    write_wav(SFX_DIR / "ambient_pad.wav", sig)


def make_whoosh(name: str, dur=0.42, f_start=220, f_end=900):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, len(t))
    # Simple swept low-pass/band resonance feel
    freq = np.linspace(f_start, f_end, len(t))
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    sig = (0.35 * tone + 0.25 * noise) * np.sin(np.pi * t / dur) ** 1.5
    write_wav(SFX_DIR / name, sig * 0.65)


def make_pop(name="pop_ui.wav", dur=0.16):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    freq = np.linspace(680, 1280, len(t))
    sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 28.0)
    write_wav(SFX_DIR / name, sig * 0.7)


def make_neural_chime(name="neural_chime.wav", dur=0.85):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    sig = (
        0.5 * np.sin(2 * np.pi * 587.33 * t)
        + 0.35 * np.sin(2 * np.pi * 880.0 * t)
        + 0.25 * np.sin(2 * np.pi * 1174.66 * t)
    ) * np.exp(-t * 4.5) * env_fade(len(t), 0.01, 0.2)
    write_wav(SFX_DIR / name, sig * 0.55)


def make_juggle_bounce(name="juggle_bounce.wav", dur=0.95):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    sig = np.zeros_like(t)
    for hit in [0.05, 0.35, 0.65]:
        idx = int(hit * SR)
        seg_n = min(len(t) - idx, int(0.18 * SR))
        lt = np.linspace(0, seg_n / SR, seg_n, endpoint=False)
        sig[idx : idx + seg_n] += np.sin(2 * np.pi * (380 + 180 * np.exp(-lt * 20)) * lt) * np.exp(-lt * 22)
    write_wav(SFX_DIR / name, sig * 0.6)


def make_toothbrush_scrub(name="toothbrush_scrub.wav", dur=1.05):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1, len(t))
    pulse = 0.5 + 0.5 * np.sin(2 * np.pi * 5.5 * t)
    sig = noise * pulse * env_fade(len(t), 0.05, 0.15) * 0.28
    write_wav(SFX_DIR / name, sig)


def make_cold_shower(name="cold_shower.wav", dur=1.35):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    rng = np.random.default_rng(11)
    noise = rng.normal(0, 1, len(t))
    shimmer = np.sin(2 * np.pi * 1400 * t) * 0.06
    sig = (noise * 0.28 + shimmer) * env_fade(len(t), 0.15, 0.3)
    write_wav(SFX_DIR / name, sig)


def make_yawn_swell(name="yawn_swell.wav", dur=1.25):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    freq = 240 + 110 * np.sin(np.pi * t / dur)
    sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.sin(np.pi * t / dur) ** 1.3
    write_wav(SFX_DIR / name, sig * 0.45)


def make_shock_zap(name="shock_zap.wav", dur=0.34):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    rng = np.random.default_rng(99)
    buzz = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.4 + rng.normal(0, 0.4, len(t))
    sig = buzz * np.exp(-t * 11.0)
    write_wav(SFX_DIR / name, sig * 0.6)


def make_heartbeat(name="heartbeat_thump.wav", dur=1.15):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    sig = np.zeros_like(t)
    for beat in [0.05, 0.28, 0.65, 0.88]:
        idx = int(beat * SR)
        seg_n = min(len(t) - idx, int(0.16 * SR))
        lt = np.linspace(0, seg_n / SR, seg_n, endpoint=False)
        sig[idx : idx + seg_n] += np.sin(2 * np.pi * (95 * np.exp(-lt * 12) + 42) * lt) * np.exp(-lt * 18)
    write_wav(SFX_DIR / name, sig * 0.85)


def make_water_splash(name="water_splash.wav", dur=0.75):
    t = np.linspace(0, dur, int(dur * SR), endpoint=False)
    rng = np.random.default_rng(23)
    noise = rng.normal(0, 1, len(t))
    drop = np.sin(2 * np.pi * np.linspace(500, 1400, len(t)) * t) * 0.25
    sig = (noise * 0.45 + drop) * np.exp(-t * 5.0) * env_fade(len(t), 0.01, 0.1)
    write_wav(SFX_DIR / name, sig * 0.65)


def main():
    dur = 160.0
    cap = Path("captions.json")
    if cap.exists():
        data = json.loads(cap.read_text(encoding="utf-8"))
        dur = float(data.get("duration", 160.0)) + 0.5

    make_ambient_pad(dur)
    make_whoosh("whoosh_in.wav", 0.42, 220, 880)
    make_whoosh("whip_pan.wav", 0.26, 360, 1250)
    make_pop()
    make_neural_chime()
    make_juggle_bounce()
    make_toothbrush_scrub()
    make_cold_shower()
    make_yawn_swell()
    make_shock_zap()
    make_heartbeat()
    make_water_splash()
    print(f"[sfx] Generated 12 procedural WAV files in {SFX_DIR}/")


if __name__ == "__main__":
    main()
