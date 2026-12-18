#!/usr/bin/env python3
"""Hafız Sarayı ses işi.

Üretir (OUT=/out → sunucuda /data/hafiz-audio → sitede /audio/):
  seg/{sure}.json             Alafasy kelime zamanları  {"ayet": [[kelime, başla_ms, bitir_ms], ...]}
  tilavet/SSSAAA.mp3          Alafasy ayet tilaveti, mono 64 kbps
  wbw/SSS_AAA_WWW.mp3         kelime kelime Arapça, mono 40 kbps
  meal/tr/SSSAAA.mp3          Türkçe meal, Piper tr_TR-fahrettin-medium, mono 48 kbps
  meal/en/SSSAAA.mp3          İngilizce meal, Piper en_US-ryan-medium, mono 48 kbps
  manifest.json               hangi set tamamlandı (uygulama buna göre yerel dosyayı kullanır)
  progress.json               ilerleme
Kesilip yeniden başlatılırsa var olan dosyaları atlar. Kur'an metni sentetik sesle okunmaz; yalnızca meal.
"""
import io, json, os, re, subprocess, sys, tarfile, threading, time, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor

OUT = os.environ.get("OUT", "/out")
API = "https://api.quran.com/api/v4"
UA = {"User-Agent": "HafizSarayi-audio/1.0 (+https://hafiz.ortakofis.org)"}
QJ = "https://registry.npmjs.org/quran-json/-/quran-json-3.1.2.tgz"
HF = "https://huggingface.co/diffusionstudio/piper-voices/resolve/main"
VOICES = {"tr": "tr/tr_TR/fahrettin/medium/tr_TR-fahrettin-medium.onnx",
          "en": "en/en_US/ryan/medium/en_US-ryan-medium.onnx"}
lock = threading.Lock()
prog = {"started": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "sets": {}}


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


def save_json(path, obj):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, path)


def bump(name, done=0, total=None, fail=0):
    with lock:
        s = prog["sets"].setdefault(name, {"done": 0, "total": 0, "fail": 0})
        s["done"] += done; s["fail"] += fail
        if total is not None: s["total"] = total
        prog["updated"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        if s["done"] % 200 == 0 or done == 0:
            save_json(f"{OUT}/progress.json", prog)


def get(url, tries=6):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except Exception as e:  # ağ hatası: bekle ve tekrar dene
            if k == tries - 1: raise
            time.sleep(2 ** k)


def encode(data, dst, kbps, rate):
    """Sesi mono mp3'e çevirir; önce .tmp'ye yazıp atomik taşır."""
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    tmp = dst + ".tmp.mp3"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", "pipe:0", "-ac", "1", "-ar", str(rate),
                    "-b:a", f"{kbps}k", "-map_metadata", "-1", tmp], input=data, check=True)
    os.replace(tmp, dst)


def manifest(**flags):
    path = f"{OUT}/manifest.json"
    with lock:
        m = {}
        if os.path.exists(path):
            try: m = json.load(open(path))
            except Exception: m = {}
        m.setdefault("sets", {}).update(flags)
        m["updated"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        save_json(path, m)


# ---------- 1) dizin: ayet ses adresleri, kelime zamanları, kelime ses adresleri ----------
def build_index():
    path = f"{OUT}/index.json"
    if os.path.exists(path):
        return json.load(open(path))
    idx = {"tilavet": [], "wbw": []}
    os.makedirs(f"{OUT}/seg", exist_ok=True)
    for sid in range(1, 115):
        seg = {}
        page = 1
        while True:
            j = json.loads(get(f"{API}/verses/by_chapter/{sid}?audio=7&words=true&word_fields=audio_url&per_page=50&page={page}"))
            for v in j["verses"]:
                a = int(v["verse_key"].split(":")[1])
                au = v.get("audio") or {}
                seg[a] = [[g[0], g[2], g[3]] for g in (au.get("segments") or []) if len(g) >= 4]
                if au.get("url"): idx["tilavet"].append([sid, a, au["url"]])
                for w in v.get("words", []):
                    if w.get("char_type_name") == "word" and w.get("audio_url"):
                        idx["wbw"].append(w["audio_url"])
            if not (j.get("pagination") or {}).get("next_page"): break
            page += 1
        save_json(f"{OUT}/seg/{sid}.json", seg)
        log("dizin", sid)
    save_json(path, idx)
    manifest(seg=True)
    return idx


# ---------- 2) tilavet ve 3) kelime kelime ----------
def run_downloads(idx):
    def one_t(item):
        sid, a, url = item
        dst = f"{OUT}/tilavet/{sid:03d}{a:03d}.mp3"
        if os.path.exists(dst): bump("tilavet", 1); return
        try:
            src = url if url.startswith("http") else f"https://verses.quran.com/{url}"
            encode(get(src), dst, 64, 44100); bump("tilavet", 1)
        except Exception as e:
            log("tilavet hata", sid, a, e); bump("tilavet", fail=1)

    def one_w(url):
        name = os.path.basename(url)
        dst = f"{OUT}/wbw/{name}"
        if os.path.exists(dst): bump("wbw", 1); return
        try:
            src = url if url.startswith("http") else f"https://audio.qurancdn.com/{url}"
            encode(get(src), dst, 40, 22050); bump("wbw", 1)
        except Exception as e:
            log("wbw hata", url, e); bump("wbw", fail=1)

    for name, items, fn in (("tilavet", idx["tilavet"], one_t), ("wbw", idx["wbw"], one_w)):
        bump(name, 0, total=len(items))
        with ThreadPoolExecutor(6) as ex:
            list(ex.map(fn, items))
        ok = prog["sets"][name]["fail"] == 0
        if ok: manifest(**{name: True})
        log(name, "bitti", prog["sets"][name])


# ---------- 4) TR / EN meal (Piper) ----------
def clean(t):
    t = re.sub(r"\[(\d+)\]", "", t)           # dipnot işaretleri
    t = t.replace("[", "").replace("]", "")   # İngilizce mealdeki köşeli ek sözcükler okunur, parantez okunmaz
    return re.sub(r"\s+", " ", t).strip()


def run_meal():
    from piper.voice import PiperVoice
    tgz = tarfile.open(fileobj=io.BytesIO(get(QJ)))
    os.makedirs(f"{OUT}/voices", exist_ok=True)
    for lang, rel in VOICES.items():
        mp = f"{OUT}/voices/{os.path.basename(rel)}"
        for ext in ("", ".json"):
            if not os.path.exists(mp + ext):
                data = get(f"{HF}/{rel}{ext}")
                with open(mp + ext + ".tmp", "wb") as f: f.write(data)
                os.replace(mp + ext + ".tmp", mp + ext)
        voice = PiperVoice.load(mp)
        items = []
        for sid in range(1, 115):
            d = json.load(tgz.extractfile(f"package/dist/chapters/{lang}/{sid}.json"))
            for v in d["verses"]:
                items.append((sid, v["id"], clean(v.get("translation", ""))))
        name = f"meal_{lang}"
        bump(name, 0, total=len(items))
        for sid, a, text in items:
            dst = f"{OUT}/meal/{lang}/{sid:03d}{a:03d}.mp3"
            if os.path.exists(dst) or not text: bump(name, 1); continue
            try:
                buf = io.BytesIO()
                with wave.open(buf, "wb") as w:
                    voice.synthesize(text, w, sentence_silence=0.25)
                encode(buf.getvalue(), dst, 48, 22050); bump(name, 1)
            except Exception as e:
                log("meal hata", lang, sid, a, e); bump(name, fail=1)
        if prog["sets"][name]["fail"] == 0: manifest(**{name: True})
        log(name, "bitti", prog["sets"][name])


def main():
    os.makedirs(OUT, exist_ok=True)
    idx = build_index()
    t_meal = threading.Thread(target=run_meal, name="meal")   # CPU işi (meal) ve ağ işi (indirme) aynı anda
    t_meal.start()
    run_downloads(idx)
    t_meal.join()
    save_json(f"{OUT}/progress.json", prog)
    failed = sum(s["fail"] for s in prog["sets"].values())
    log("hepsi bitti, hata:", failed)
    sys.exit(1 if failed else 0)      # hata varsa Docker yeniden başlatır (on-failure), var olanları atlar


if __name__ == "__main__":
    main()
