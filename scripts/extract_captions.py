import json
import subprocess
from pathlib import Path
from faster_whisper import WhisperModel

AUDIO_PATH = Path("audio/voiceover.mp3")
OUT_PATH = Path("captions.json")


def get_audio_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


def group_words_into_phrases(words, max_words=3, max_chars=24, pause_split=0.38):
    phrases = []
    cur = []
    cur_chars = 0

    for w in words:
        text = w["word"].strip()
        if not text:
            continue

        should_split = False
        if cur:
            gap = w["start"] - cur[-1]["end"]
            if gap > pause_split:
                should_split = True
            elif len(cur) >= max_words:
                should_split = True
            elif cur_chars + len(text) + 1 > max_chars:
                should_split = True
            elif cur[-1]["word"].strip().endswith((".", "!", "?", ",")):
                should_split = True

        if should_split:
            phrases.append(
                {
                    "start": round(cur[0]["start"], 3),
                    "end": round(cur[-1]["end"], 3),
                    "displayEnd": round(cur[-1]["end"] + 0.25, 3),
                    "words": cur,
                }
            )
            cur = []
            cur_chars = 0

        cur.append(
            {
                "word": text,
                "start": round(w["start"], 3),
                "end": round(w["end"], 3),
            }
        )
        cur_chars += len(text) + 1

    if cur:
        phrases.append(
            {
                "start": round(cur[0]["start"], 3),
                "end": round(cur[-1]["end"], 3),
                "displayEnd": round(cur[-1]["end"] + 0.3, 3),
                "words": cur,
            }
        )
    return phrases


def main():
    if not AUDIO_PATH.exists():
        raise FileNotFoundError(f"Missing {AUDIO_PATH}")

    duration = get_audio_duration(str(AUDIO_PATH))
    print(f"[captions] Audio duration: {duration:.4f}s")

    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, info = model.transcribe(str(AUDIO_PATH), word_timestamps=True)
    print(f"[captions] Detected language: {info.language} (prob={info.language_probability:.2f})")

    all_words = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            all_words.append(
                {
                    "word": w.word.strip(),
                    "start": float(w.start),
                    "end": float(w.end),
                }
            )

    phrases = group_words_into_phrases(all_words)
    payload = {
        "duration": round(duration, 4),
        "language": info.language or "en",
        "wordCount": len(all_words),
        "phraseCount": len(phrases),
        "phrases": phrases,
    }
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[captions] Wrote {len(phrases)} phrases ({len(all_words)} words) -> {OUT_PATH}")


if __name__ == "__main__":
    main()
