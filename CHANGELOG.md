# Değişiklik günlüğü

## Tek yazı sistemi: Inter + IBM Plex Sans Arabic
- Site, yönetim/danışman/tester panelleri, çerez sayfası, yardım botu ve simülasyon aynı yazı tipini ve ölçeği kullanıyor (`site/assets/type.css`)
- Arayüz: Inter (değişken, Türkçe karakterler dahil); Arapça arayüz: IBM Plex Sans Arabic; Kur'an metni ayrı yazı tipinde kalır
- Ölçek: 12 · 14 · 16 · 17 · 18 · 20 · 24 · 28-36 · 36-56 px; başlık 650-700, düğme 600, gövde 400; sıkı başlık aralığı, rahat satır yüksekliği (1.6)
- Yazı tipleri kendi sunucumuzda (SIL OFL): Google'a istek gitmez (KVKK), çevrimdışı da çalışır
- Service worker v3: stil ve simgeler arkada güncellenir

## Sprint: Bugün kartı, sesli kontrol, hatırlatıcı, sure indirme
- **Bugün kartı:** şehirde günlük hedef çubuğu (dk), bekleyen tekrar sayısı, seri; "Tekrara başla" ve "Kaldığım yerden"
- **Kendini kaydet:** tekrar sırasında ayeti ezbere okuyup kaydet; önce kendi sesin, sonra kari (Alafasy) çalar. Kayıt yalnızca cihazda kalır, hiçbir yere gönderilmez
- **Günlük hatırlatıcı:** Ayarlar → Hatırlatıcı; bildirim saati (07:00 / 12:30 / 18:00 / 21:00). Telefona kurulu uygulamada (Android/Chrome) arka planda bildirim; her cihazda çalışan "📅 Takvime ekle" (.ics, her gün)
- **Sure indir:** binada "⬇ İndir" ile surenin tüm tilavet, meal ve kelime sesleri cihaza; ilerleme yüzdesi; tekrar basınca silme. Ayarlar'da kullanılan alan
- Service worker v2: indirilen sesler önce cihazdan çalınır, bildirime dokununca uygulama açılır

## Ezber sprinti: tekrar, kurulum, kaydırma, plan sihirbazı
- **Aralıklı tekrar:** ✅ Öğrendim yapılan ayet 1-3-7-16-35-90 gün sonra yeniden sorulur. Listem → 🔁 Bugün tekrar; alt çubukta kırmızı sayı rozeti; katta "Hatırladım / Zorlandım"
- **Telefona kur (PWA):** ana ekrana eklenir; açılan sureler, kelime sesleri ve veriler cihazda saklanır, internetsiz açılır (Menü → Telefona kur)
- **Kaydırma:** katta sola/sağa kaydır = sonraki/önceki kelime, yukarı/aşağı = kat değiştir; yavaş sürükleme etrafa bakmaya devam eder
- **İlk açılış sihirbazı:** hedef, günlük süre ve Arapça okuma seviyesi; hazır oynatma listesi ve günlük görev kurar (Menü → Planımı kur)
- **Kelime alt kartı (mobil):** katta seçili kelime, okunuşu ve anlamı altta büyük kartta
- **Otomatik performans:** yavaş cihazda çözünürlük kendiliğinden düşer
- Simgesi SVG'ye dönüşen menü yazıları artık doğru çevriliyor

## Mobil sade arayüz
- Üst çubuk tek satır: konum (ör. "İhlâs › Kat 1"), dil (dokununca açılır), tema; puan ve seri Menü başlığına taşındı
- Erken erişim notu mobilde 2 satır; dokununca açılır
- Rehber paneli kompakt: metin 2 satır, butonlar yatay kaydırılır
- Dokunmatik cihazlarda kumanda varsayılan kapalı; sağ alttaki pusula düğmesiyle açılır/kapanır
- Oynatıcı mobilde daha alçak; kontroller tek satırda kaydırılır, Besmele penceresi oynatıcıyla çakışmaz

## Simülasyonda tema ve dil seçimi
- Üst çubukta açık / koyu / sistem tema düğmesi (ana siteyle aynı tercih, `hafiz:theme`)
- Koyu temada 3D şehir gece görünümü (gece göğü, ay ışığı); açık temada gündüz
- TR · EN · AR dil seçici (ana sitedeki gibi); site ve uygulama dili birbirini takip eder
- Kartlar, paneller, kumanda ve not şeridi açık temaya uyumlu

## 3D ortam ve uygulama arayüzü yenilendi (ui-ux-pro-max)
- Gökyüzü: tepe maviden ufukta sıcak kreme geçen gradyan, uyumlu sis; ACES ton eşleme
- Şehir: adaçayı yeşili zemin, kum taşı mahalle plakaları; Mekkî binalar kum taşı, Medenî binalar açık turkuaz taş; kemerli, içeriden ışıklı pencereler
- Seçim çerçevesi neon yeşil yerine altın; kat salonlarında yumuşak pastel duvarlar (her ayetin kendi tonu korunur), altın kürsü; salon arka planı koyu zümrüt
- Arayüz: zümrüt tonlu koyu tema belirteçleri, mor sürüm rozeti kaldırıldı; butonlardaki emojiler otomatik olarak SVG simgeye dönüşür

## UI/UX modernizasyonu (ui-ux-pro-max: "Accessible & Ethical")
- Site, yönetim/danışman/tester panelleri ve uygulama menüsünde emoji simgeler yerine SVG simge seti (`/assets/icons.svg`, Lucide ISC + Simple Icons CC0)
- Okunaklı yazı tipi: Atkinson Hyperlegible (Arapça: Noto Kufi Arabic, Kur'an metni: Scheherazade New)
- Yeni tasarım belirteçleri (zümrüt + altın, açık/koyu/sistem), 44–48 px dokunma hedefleri, 4.5:1 kontrast
- Erişilebilirlik: "İçeriğe geç" bağlantısı, görünür odak halkaları, `prefers-reduced-motion`, megamenüde `aria-expanded` + Escape
- Ana sayfaya sayılar şeridi (114 sure · 6.236 ayet · 77.429 kelime · 3 dil) ve güven rozetleri
- Yardım botu yeni stil ve simgelerle

## v0.1.0 · Beta (erken erişim) — 2026-12-18

İlk herkese açık sürüm.

- Anonim kullanıcı adı (anonimNNNN), çerez onayı ve /cerez-politikasi/ sayfası (TR/EN/AR). Onay verilirse yalnızca anonim kullanım (süre, ekranlar, tıklama, çalışılan ayetler) kaydedilir; 12 aydan eski kayıtlar her gece silinir. Ayarlar → Gizlilik ile değiştirilebilir.
- Yardım botu ve ayet hata bildirimleri anonim adla gelir.
- Yönetim: 📈 Raporlar (günlük / haftalık / aylık: tekil anonim, yeni ziyaretçi, oturum, dakika, tıklama, sureler, ekranlar, cihaz, dil, CSV) ve anonim ziyaretçi geçmişi; 👣 Anonim etkinlik listesi; SMTP durumu.
- Erken erişim: ✅ Onayla → tester hesabı açılır, kişiye şifre belirleme e-postası gider (SMTP gerekir). /tester/ girişi: deneme listesi, geri bildirim gönderme ve durumunu izleme.
- Panel: giriş ve panel ekranı üst üste görünme hatası düzeltildi; http istekleri https'e yönlenir.
- Veritabanı: PocketBase (`tools/pocketbase`): başvurular, öneri/istek/hata, ayet hata bildirimleri, danışman incelemeleri, gönüllü pozisyonlar, duyurular, iş birlikçiler/sponsorlar (logo), kullanıcı rolleri (admin, danisman, editor).
- /yonetim/: yönetim paneli; tüm koleksiyonlarda arama, filtre, sayfalama, ekle/düzenle/sil, CSV, logo yükleme, danışman ekleme (şifre e-postası).
- /danisman/: danışman paneli; açık bildirimler, üstlen, görüş (karar + kaynak), çözüldü; ayeti uygulamada açma.
- Site: monitör + telefon mockup, açık/koyu/sistem teması, WhatsApp / telefon / LinkedIn, başvurular panele kaydolur (e-posta yedeği), kariyer ve iş birlikçiler panelden gelir, yardım botu (SSS + öneri/hata bildirimi).
- Uygulama: Tam ayet → 🐞 Hata / öneri bildir (danışmanlara gider), Menü → 💬 Yardım ve SSS, 🏠 Proje sitesi; ?s=&a= bağlantısıyla doğrudan kata açılır.
- Tanıtım sitesi: hafiz.ortakofis.org artık tek sayfalık proje sitesi (TR/EN/AR, megamenü, footer, ekran görüntüleri, tanıtım videosu, açık kaynak / kâr amacı gütmeyen, danışman çağrısı, gönüllü pozisyonlar, erken erişim başvurusu). Uygulama /simulasyon/ adresinde.
- Pencereler (Özellikler, Listem, Oynatıcı…) bilgisayarda başlığından sürüklenir, yeri hatırlanır; çift tık varsayılan yere döndürür. Telefonda sabit.
- Sure listesinden seçince doğrudan binaya girilir. Serbest gezinti "Oynatma listem N" olarak sırayla kaydedilir; Kaldığım yer / Sure seç yeni oturum açar.
- Listem → Yeni liste: açık olan bina ve katla başlar.
- 🎵 Oynatma listeleri (Listem → Oynatma listem): ad ve simge değiştirilebilir, sure/ayet aralığı ekle-çıkar, cüz listesi ("3. cüzdayım"), seçili surelerden liste; kaldığı yeri hatırlar, ilerleme çubuğu.
- ▶ İleri (şehirde) artık "Nereden devam edelim?" penceresini açar: kaldığın yer ve listelerin (🚶 Git / 🎧 Dinle). Liste yoksa öneriler: Hatime başla, Namaz sureleri, 30. cüz, Cuma: Kehf, Yâsîn-Mülk-Rahmân.
- Liste dinlenirken sure bitince listedeki sıradaki sureye kendiliğinden geçer (besmeleyle).
- Sunucu ses arşivi: `tools/audio` işi tilaveti (Alafasy, 64 kbps) ve kelime kelime Arapçayı (40 kbps) indirip sıkıştırır, TR/EN meali Piper ile bir kez üretir (48 kbps) → `/audio/`. Uygulama hazır olan seti sunucudan çalar, olmayanı dış kaynaktan.
- Şehirde binaya dokununca kamera açısı ve uzaklığı korunur; yalnızca binaya kayar.
- "Salon" yerine her yerde "Kat".
- Yeni 🎛 Oynatıcı penceresi (telefonda altta, bilgisayarda sağda): ayetin Arapçası okundukça renklenir, okunuş ve TR/EN meal; ⏮ ⏯ ⏭ ⏹, hız −/+, 🔁 tekrar (1/3/5/10), ⏳ ayet arası bekleme. Kamera aynı anda duvardaki kelimeleri takip eder.
- Dinleme modu tilavetli: Quran.com kelime zamanlarıyla (Alafasy) tam ayet tilaveti kelime kelime takip edilir; "🔤 Tane tane" seçeneği kelime kelime okur.
- Dinlemeden sonra otomatik meal okuma varsayılan olarak kapatıldı (Ayarlar'dan açılabilir); İstiâze yedeği ve Sadakallâhülazîm Türkçe doğal sesle.
- Tam ayet penceresinde kelime kelime dinleme: takip "bu pencerede" (okunan kelime turuncu, okunanlar yeşil) veya "binada, kat kat"; ayet ayet sure sonuna kadar devam eder.
- Tam ayet penceresinde her kelimede hızlı ✅ 📖 🔴 📌 🔊 düğmeleri; durum renkleri hat altında ve kartta görünür.
- Sürüm rozeti otomatik: her GitHub güncellemesinde GitHub Actions `data/version.json` yazar (VERSION + commit sayısı); rozet ve Hakkında buradan okur.
- Üstte kapatılabilir erken erişim notu: veriler cihazda tutulur, "Verilerimi yedekle" bağlantısı, destek çağrısı ve iletişim e-postası.
- Yedek: 📧 E-postayla gönder (telefonda paylaş menüsü ile dosya eki).
- Sure başlarında (1. kat) duvarlarda sabit İstiâze + Besmele kuşağı; Tevbe'de besmele yok notu, Fâtiha'da besmele 1. ayet.
- Dinle: sure başından başlarken İstiâze + Besmele (Besmele gerçek kari sesiyle), ortadan başlarken İstiâze; durdurunca ve bitince "Sadakallâhü'l-azîm".
- Tilavet secdesi ayetleri (14 + Şâfiî'ye göre 22:77): salonda pembe-sarı uyarı kuşağı, rehber kartında uyarı, binada parlayan kat, dinlerken secde duraklaması.
- Meal dili: Türkçe / English / TR + EN (dinlerken sırayla okunur).
- Meal/tefsir için doğal erkek sesi: Piper TTS (açık kaynak, tarayıcıda çalışır) — tr_TR-fahrettin, en_US-ryan, ar_JO-kareem; ilk kullanımda indirilir, yoksa cihaz sesine düşer. Kur'an metni sentetik sesle okunmaz.
- 🎯 Görevler: çoklu seçilen sureleri günlük/haftalık/aylık dakika hedefiyle önceliklilere ekleme; Listem → 🎯 Öncelikli; şehirde öncelikli binalar turuncu parlar.
- Kaldığın yerden devam: açılışta son sure/ayet ve salonu hatırlatan "▶ Devam et" kartı (tarayıcıda saklanır).
- 📊 Geçmişim (Listem içinde): toplam süre, son 7 gün, son 14 gün çubuk grafiği, 12 haftalık ısı haritası, en çok çalışılan sureler ve gün gün hangi ayette ne kadar çalışıldığı. 90 sn hareketsizlikte süre sayılmaz; yedeğe (.hfztdz) dahildir.
- 🎧 Salonu / binayı dinle: kelimeler sırayla okunur, kamera takip eder, okunan kelimenin hat rengi değişir (okunan turuncu, bitenler yeşil); bina modunda kat kat ilerler.
- Okuma hızı 0.5×–2× (Ayarlar + rehber kartındaki ⏩ butonu).
- Duvar altyazıları: Türkçe okunuş, Latin harfleri, Türkçe ve İngilizce anlam; tek veya çok dil seçilebilir.
- Dinlerken ayetten sonra meal ve/veya tefsir okunması; Tam ayet penceresinde tefsir metni ve 🔊 Tefsiri oku.
- Testte "hangi kelime" sorusunun yanında 🔊 dinle butonu.
- Üst çubukta 🌐 dil değiştirme butonu (TR → EN → AR).
- 3D şehir: 114 sure binası; Mushaf, Nüzul, Cüz, A–Z, Mekkî/Medenî, Uzunluk, Durum, Olaylar gruplaması
- Gerçek bina: cam cephe, kalın döşeme, altın kubbe, camdan görünen salonlar, kesit görünümü
- Salon: ayetin kelimeleri duvarlarda; ayete göre lowpoly nesne ya da mecazi sembol (elle değiştirilebilir)
- Kelime kartı: Türkçe ve İngilizce anlam, yaklaşık Türkçe okunuş, Latin harf çevirisi, kelime sesi
- Tam ayet: ayetin tamamını tek seferde görme, okunuş, Latin, TR/EN meal, tilavet ve meal dinleme
- Rehberli ▶ İleri akışı, kumanda (◀ ▶ ▲ ▼ OK), joystick ile serbest gezinme, klavye
- Durum renkleri (öğrendim / çalışıyorum / zorlanıyorum / pin) sure, ayet ve kelime düzeyinde
- Meal, El-Muhtasar tefsiri (TR/EN/AR), tilavet (Mishary Alafasy), erkek sesle meal okuma
- Türkçe, English, العربية arayüz
- Zaman çizelgesi: 13 olay, ayet atıfları, TDV İslâm Ansiklopedisi kaynakları
- `.hfztdz` yedek dosyası ile dışa/içe aktarma
- Şehirde seçili bina yeşil, parlayan kenar çizgileriyle vurgulanır; diğerleri yarı saydam; çoklu bina seçimi
- Pencerelerdeki sekme ve düğmeler alt satıra kayar, hiçbiri gizlenmez
- Dockerfile + nginx (Coolify), CloudPanel kurulum betikleri
