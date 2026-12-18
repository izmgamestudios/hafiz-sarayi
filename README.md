# Hafız Sarayı · حافظ

**Kur'an ezberi için 3D hafıza sarayı.** Her sure bir bina, her ayet bir kat, ayetin kelimeleri o kattaki salonun duvarlarında.

Canlı: **https://hafiz.ortakofis.org** · Sürüm: **v0.1.0 · Beta (erken erişim)** · [Değişiklik günlüğü](CHANGELOG.md)

Çocuklar, hafız adayları ve yaşlılar için; Kur'an'ı, Allah'ı ve İslâm'ı son teknolojiyle anlatmayı amaçlayan, hayır amaçlı, açık kaynak bir çalışmadır. Şirk koşmaktan, bilerek ya da bilmeyerek hata yapmaktan Allah'a sığınırız. Bu uygulama bir öğrenme ve tekrar aracıdır; bir hocanın, bir hafızın yerini tutmaz.

## Neler var

- **Şehir → Bina → Salon:** 114 bina; Mushaf, Nüzul, Cüz, A–Z, Mekkî/Medenî, Uzunluk, Durum ve Olaylar gruplaması
- **Gerçek bina:** cam cephe, kalın döşemeler, altın kubbe; yakın katların salonları camdan görünür, kesit görünümü
- **Salon nesneleri:** ayet somut bir şeyden bahsediyorsa lowpoly modeli (fil, gemi, dağ…), soyut anlamlar için semboller (ışık, yol, kum saati, tesbih…). Allah, peygamberler ve insanlar tasvir edilmez.
- **Rehberli ilerleme:** tek ▶ İleri düğmesiyle oku → hatırla → test → üst kat
- **Kumanda ve joystick:** ◀ ▶ ▲ ▼ OK her yerde; serbest uçuş/yürüyüş; klavye desteği
- **Kelime kartı ve tam ayet:** Türkçe/İngilizce anlam, yaklaşık Türkçe okunuş, Latin harf çevirisi; ayetin tamamını tek seferde görme ve dinleme
- **Durum renkleri:** ✅ öğrendim · 📖 çalışıyorum · 🔴 zorlanıyorum · 📌 pin (sure, ayet ve kelime düzeyinde)
- **Meal, tefsir, ses:** TR/EN meal, El-Muhtasar tefsiri (TR/EN/AR), kelime kelime anlam, Mishary Alafasy tilaveti, meal/tefsir için cihazın erkek sesi
- **Üç dil:** Türkçe, English, العربية (sağdan sola)
- **Zaman çizelgesi:** 13 olay (570–632), ayet atıfları ve TDV İslâm Ansiklopedisi kaynakları
- **Yedek:** `.hfztdz` dosyasıyla dışa/içe aktarma

## Çalıştırma

Tek sayfa, derleme adımı yok.

```bash
bash setup.sh          # 114 surenin TR/EN verisini data/ altına indirir (Node.js gerekir)
python3 -m http.server 8080
```

### Docker / Coolify

```bash
docker build -t hafiz-sarayi .
docker run -p 8080:80 hafiz-sarayi
```

Coolify: **New Resource → Public Repository** → `https://github.com/izmgamestudios/hafiz-sarayi` → Build Pack: **Dockerfile** → Port: `80` → Domain: `https://hafiz.ortakofis.org`. Dockerfile 114 surenin verisini derleme sırasında indirir ve 6236 ayeti doğrular; nginx tefsir ve kelime anlamları için `/api/qenc/` ve `/api/qcom/` proxy'lerini sağlar.

### CloudPanel (alternatif)

Statik site aç, dosyaları yükle, `bash setup.sh` çalıştır, `nginx-proxy.conf` içeriğini vhost'a ekle.

## Yapı

| Dosya | Görev |
|---|---|
| `index.html` | Uygulamanın tamamı (three.js 0.170, ES modülleri) |
| `data/starter.json` | Sure listesi, nüzul sırası, cüz; Fatiha ve 105–114 (TR/EN) gömülü |
| `Dockerfile`, `docker/nginx.conf` | Coolify/Docker yayını |
| `setup.sh`, `nginx-proxy.conf` | CloudPanel yayını |

## Katkı ve danışmanlık

İlahiyat fakültesi mezunu hocalarımızı, hafızlarımızı ve din eğitimcilerimizi; meal ve tefsir seçimi, çocuklara ve yaşlılara uygun anlatım, ezber yöntemi ve içerik denetimi konularında danışmanlık vermeye saygıyla davet ediyoruz. Bir hata görürseniz lütfen issue açın ya da yazın: izmgamestudios@gmail.com

## Kaynaklar ve lisanslar

- Kod: **MIT** (bkz. `LICENSE`)
- Arapça metin, TR/EN meal: [quran-json](https://github.com/risan/quran-json) (CC BY 4.0), Uthmani metin King Fahd / QuranEnc
- Nüzul sırası ve cüz: [quran-meta](https://www.npmjs.com/package/quran-meta) (MIT), Kahire (Kral Fuad) Mushafı 1924 sırası
- Tefsir: El-Muhtasar fi't-Tefsîr, [QuranEnc.com](https://quranenc.com)
- Kelime anlamı ve sesleri: [Quran.com](https://quran.com) · Tilavet: [EveryAyah.com](https://everyayah.com), Mishary Rashid Alafasy
- Olaylar: [TDV İslâm Ansiklopedisi](https://islamansiklopedisi.org.tr)
- Hat: Scheherazade New (SIL OFL) · 3D: [three.js](https://threejs.org) (MIT)

QuranEnc ve Quran.com içerikleri kendi kullanım şartlarına tabidir; ticari kullanımdan önce izinleri kontrol edin.

---
IZM Game Studios · Ortak Ofis · Teknodoz

## Ses kaynakları (meal / tefsir)
- Doğal erkek sesi: [Piper TTS](https://github.com/rhasspy/piper) ses modelleri, tarayıcıda `@mintplex-labs/piper-tts-web` (MIT) ile çalışır.
  - Türkçe `tr_TR-fahrettin-medium`, İngilizce `en_US-ryan-medium` (RyanSpeech, CC BY-NC-SA 4.0 — ticari olmayan kullanım), Arapça `ar_JO-kareem-medium`.
  - Her modelin lisansı kendi MODEL_CARD dosyasındadır; ücretli bir sürüm düşünülürse sesler yeniden değerlendirilmelidir.
- Kur'an tilaveti ve Besmele: EveryAyah (Mishary Alafasy). Kur'an metni hiçbir zaman sentetik sesle okunmaz.

## Ses arşivi (sunucuda bir kez)
```bash
git clone --depth 1 https://github.com/izmgamestudios/hafiz-sarayi /root/hafiz-src
docker build -t hafiz-audio /root/hafiz-src/tools/audio
mkdir -p /data/hafiz-audio
docker run -d --name hafiz-audio --restart on-failure:5 --cpus 2 -v /data/hafiz-audio:/out hafiz-audio
docker logs -f hafiz-audio            # ilerleme; ayrıca /data/hafiz-audio/progress.json
```
Coolify → uygulama → Persistent Storage → Directory mount: `/data/hafiz-audio` → `/usr/share/nginx/html/audio`. Toplam ~1.9 GB.
