"""Local Hebrew call transcription on the GPU (faster-whisper + ivrit.ai model).

Usage:
  .venv\\Scripts\\python.exe transcribe.py <audio file or folder> [--out <folder>] [--limit N]

Writes one <name>.txt per recording (timestamped lines) into --out and prints a speed summary.
Audio never leaves the machine.
"""
import argparse, glob, os, site, sys, time
from pathlib import Path

# Windows: make the pip-installed CUDA libraries (cublas, cudnn) loadable.
for sp in site.getsitepackages():
    for b in glob.glob(os.path.join(sp, "nvidia", "*", "bin")):
        os.add_dll_directory(b)
        os.environ["PATH"] = b + os.pathsep + os.environ["PATH"]

from faster_whisper import WhisperModel

MODEL = "ivrit-ai/whisper-large-v3-turbo-ct2"
AUDIO = {".m4a", ".mp3", ".wav", ".ogg", ".amr", ".3gp", ".aac"}


def fmt(t: float) -> str:
    m, s = divmod(int(t), 60)
    return f"{m:02d}:{s:02d}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--out", required=True)
    ap.add_argument("--limit", type=int, default=0)
    a = ap.parse_args()

    src = Path(a.src)
    files = [src] if src.is_file() else sorted(p for p in src.rglob("*") if p.suffix.lower() in AUDIO)
    if a.limit:
        files = files[: a.limit]
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    model = WhisperModel(MODEL, device="cuda", compute_type="float16")
    total_audio = total_wall = 0.0
    for f in files:
        dst = out / (f.stem + ".txt")
        if dst.exists():
            print("skip (done):", f.name)
            continue
        t0 = time.time()
        segs, info = model.transcribe(str(f), language="he", vad_filter=True, beam_size=5)
        lines = [f"[{fmt(s.start)}] {s.text.strip()}" for s in segs]
        wall = time.time() - t0
        dst.write_text(f"# {f.name}\n# אורך: {fmt(info.duration)}\n\n" + "\n".join(lines) + "\n", encoding="utf-8")
        total_audio += info.duration
        total_wall += wall
        print(f"{f.name} | {fmt(info.duration)} audio | {wall:.1f}s", flush=True)
    if total_wall:
        print(f"TOTAL {total_audio/60:.1f} min audio in {total_wall/60:.1f} min ({total_audio/total_wall:.1f}x realtime)")


if __name__ == "__main__":
    sys.exit(main())
