#!/usr/bin/env python3
"""Tanıtım videoları: TR / EN / AR seslendirme (Piper, açık kaynak erkek sesleri) + WebVTT altyazı.
Sunucuda (hafiz-audio imajı içinde): docker run --rm -v /root/hafiz-src/tools/promo:/promo -v /data/hafiz-audio:/out hafiz-audio nice -n 15 python /promo/make_promo.py
Çıktı: /out/promo/tanitim-{tr,en,ar}.mp4 ve .vtt  →  https://hafiz.ortakofis.org/audio/promo/
"""
import json, os, subprocess, urllib.request, wave, io, tempfile, shutil
OUT = os.environ.get("OUT", "/out"); P = "/promo"
HF = "https://huggingface.co/diffusionstudio/piper-voices/resolve/main"
VOICES = {"tr": "tr/tr_TR/fahrettin/medium/tr_TR-fahrettin-medium.onnx",
          "en": "en/en_US/ryan/medium/en_US-ryan-medium.onnx",
          "ar": "ar/ar_JO/kareem/medium/ar_JO-kareem-medium.onnx"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "HafizSarayi-promo/1.0"}), timeout=120) as r: return r.read()
def voice(lang):
    from piper.voice import PiperVoice
    vd = f"{OUT}/voices"; os.makedirs(vd, exist_ok=True); mp = f"{vd}/{os.path.basename(VOICES[lang])}"
    for ext in ("", ".json"):
        if not os.path.exists(mp + ext):
            open(mp + ext + ".tmp", "wb").write(get(f"{HF}/{VOICES[lang]}{ext}")); os.replace(mp + ext + ".tmp", mp + ext)
    return PiperVoice.load(mp)
def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"
script = json.load(open(f"{P}/script.json", encoding="utf-8"))
os.makedirs(f"{OUT}/promo", exist_ok=True)
for lang, lines in script.items():
    v = voice(lang); tmp = tempfile.mkdtemp(); segs = []; cues = []; t = 0.0
    for i, (say, sub) in enumerate(lines):
        wav = f"{tmp}/a{i:02d}.wav"
        with wave.open(wav, "wb") as w: v.synthesize(say, w, sentence_silence=0.3, length_scale=1.05)
        with wave.open(wav) as w: dur = w.getnframes() / w.getframerate()
        D = round(dur + 1.0, 2)
        seg = f"{tmp}/s{i:02d}.mp4"
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-loop", "1", "-t", str(D), "-i", f"{P}/slides/s{i:02d}.png",
                        "-i", wav, "-af", f"adelay=400|400,apad=whole_dur={D}", "-t", str(D), "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "24",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ac", "1", "-ar", "44100", seg], check=True)
        segs.append(seg); cues.append((t + 0.4, t + 0.4 + dur, sub or say)); t += D
    lst = f"{tmp}/list.txt"; open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
    dst = f"{OUT}/promo/tanitim-{lang}.mp4"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", dst + ".tmp.mp4"], check=True)
    os.replace(dst + ".tmp.mp4", dst)
    vtt = "WEBVTT\n\n" + "\n".join(f"{k + 1}\n{ts(a)} --> {ts(b)}\n{txt}\n" for k, (a, b, txt) in enumerate(cues))
    open(f"{OUT}/promo/tanitim-{lang}.vtt", "w", encoding="utf-8").write(vtt)
    shutil.rmtree(tmp); print(lang, "tamam", round(t, 1), "sn", flush=True)
