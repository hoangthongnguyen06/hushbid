"""Cuts the demo: each scene lasts as long as its voiceover (plus a beat).
Recorded clips are sped up (max 3x) to skip transaction waits, or held on
their last frame if they are shorter than the narration."""
import json, subprocess, sys
from pathlib import Path

D = Path(__file__).parent
SEG = D / "segments"; SEG.mkdir(exist_ok=True)
ORDER = ["01-title", "02-problem", "03-idea", "04-board", "05-sell", "06-alice", "07-bob", "07b-gnoweb",
         "08-reveal-alice", "08-reveal-bob", "09-settle", "10-claim", "11-billboard", "12-tech", "13-end"]
BEAT = 1.1
MAX_SPEED = 3.0

def dur(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(p)], capture_output=True, text=True).stdout
    return float(json.loads(out)["format"]["duration"])

def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)

parts = []
for name in ORDER:
    voice = D / "voice" / f"{name}.aiff"
    v = dur(voice)
    T = v + BEAT + (0.8 if name in ("01-title", "13-end") else 0)
    out = SEG / f"{name}.mp4"
    slide = D / "slides" / f"{name}.png"
    clip = D / "clips" / f"{name}.mp4"
    if slide.exists():
        vf = f"scale=1280:720,format=yuv420p,fade=t=in:st=0:d=0.35,fade=t=out:st={T-0.35:.2f}:d=0.35"
        ff("-loop", "1", "-framerate", "30", "-i", str(slide), "-i", str(voice),
           "-filter_complex", f"[0:v]{vf}[v];[1:a]adelay=350|350,apad,atrim=0:{T:.2f}[a]",
           "-map", "[v]", "-map", "[a]", "-t", f"{T:.2f}", "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
           "-c:a", "aac", "-ar", "48000", "-ac", "2", str(out))
    elif clip.exists():
        c = dur(clip)
        speed = 1.0
        if c > T:
            speed = min(c / T, MAX_SPEED)
            T = c / speed
        hold = max(0.0, T - c / speed)
        vf = (f"setpts=PTS/{speed:.4f},fps=30,scale=1280:720:force_original_aspect_ratio=decrease,"
              f"pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#17110c,tpad=stop_mode=clone:stop_duration={hold + 0.5:.2f},"
              f"format=yuv420p,fade=t=in:st=0:d=0.25")
        ff("-i", str(clip), "-i", str(voice),
           "-filter_complex", f"[0:v]{vf}[v];[1:a]adelay=250|250,apad,atrim=0:{T:.2f}[a]",
           "-map", "[v]", "-map", "[a]", "-t", f"{T:.2f}", "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
           "-c:a", "aac", "-ar", "48000", "-ac", "2", str(out))
        print(f"{name}: clip {c:.1f}s -> {T:.1f}s (x{speed:.2f}, hold {hold:.1f}s)")
    else:
        sys.exit(f"missing media for {name}")
    parts.append(out)

lst = SEG / "list.txt"
lst.write_text("".join(f"file '{p}'\n" for p in parts))
final = D / "hushbid-demo.mp4"
ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c:v", "libx264", "-preset", "slow", "-crf", "20",
   "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(final))
print(f"final {dur(final):.1f}s -> {final}")
