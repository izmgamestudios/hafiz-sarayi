// site/assets/chatbot.js — Hafız Sarayı yardım botu: SSS, bağlantılı yönlendirmeler, öneri / istek / hata bildirimi (yönetim paneline düşer)
(() => {
  if (window.HafizBot) return;
  const WA = 'https://wa.me/905417709205', LI = 'https://www.linkedin.com/in/huseyin-bayer-izmgamestudios/', MAIL = 'izmgamestudios@gmail.com';
  const lang = () => {
    const l = (document.documentElement.lang || '').slice(0, 2);
    if (['tr', 'en', 'ar'].includes(l)) return l;
    try { const s = JSON.parse(localStorage.getItem('hafiz:settings') || '{}').lang; if (['tr', 'en', 'ar'].includes(s)) return s; } catch {}
    return 'tr';
  };
  // Uygulamayla aynı anonim ad (yoksa üretilir): bildirimler bu adla gelir
  const ANON = (() => { let a = ''; try { a = JSON.parse(localStorage.getItem('hafiz:anon') || '""'); } catch {} if (!/^anonim\d{4,6}$/.test(a)){ a = 'anonim' + (1000 + Math.floor(Math.random() * 999000)); try { localStorage.setItem('hafiz:anon', JSON.stringify(a)); } catch {} } return a; })();
  const U = {
    tr: { title: 'Yardım', hi: 'Selamün aleyküm! 👋 Hafız Sarayı hakkında soru sorabilir ya da öneri, istek veya hata bildirebilirsin.', ph: 'Sorunu yaz…', send: 'Gönder', none: 'Bunu tam anlayamadım. Aşağıdan bir konu seç ya da bize yaz:', report: '📝 Öneri / hata bildir', kinds: { oneri: '💡 Öneri', istek: '🙋 İstek', hata: '🐞 Hata', soru: '❓ Soru' }, askKind: 'Ne bildirmek istersin?', askBody: 'Kısaca anlat. Hangi sayfada, hangi surede/ayette olduğunu yazarsan çok yardımcı olur.', askContact: 'Sana dönmemizi istersen e-posta ya da telefonunu yaz (isteğe bağlı). Boş geçmek için “Geç” de. Bildirimin {a} adıyla gelir.', skip: 'Geç', thanks: '✅ Teşekkürler! Bildirimin ekibimize ulaştı. Allah razı olsun.', fail: 'Gönderilemedi. E-postayla iletebilirsin:', more: 'Başka bir konu:', open: 'Yardım ve SSS', close: 'Kapat' },
    en: { title: 'Help', hi: 'Peace be upon you! 👋 Ask about Hafız Sarayı, or send a suggestion, request or bug report.', ph: 'Type your question…', send: 'Send', none: 'I didn’t quite get that. Pick a topic below or write to us:', report: '📝 Suggest / report', kinds: { oneri: '💡 Suggestion', istek: '🙋 Request', hata: '🐞 Bug', soru: '❓ Question' }, askKind: 'What would you like to send?', askBody: 'Tell us briefly. Mention the page, surah or ayah if you can.', askContact: 'Leave an email or phone if you’d like a reply (optional). Say “Skip” to leave it empty. Your message arrives as {a}.', skip: 'Skip', thanks: '✅ Thank you! Your message reached our team.', fail: 'Could not send. You can email it:', more: 'Another topic:', open: 'Help & FAQ', close: 'Close' },
    ar: { title: 'مساعدة', hi: 'السلام عليكم! 👋 اسأل عن قصر الحافظ أو أرسل اقتراحًا أو طلبًا أو بلاغ خطأ.', ph: 'اكتب سؤالك…', send: 'إرسال', none: 'لم أفهم تمامًا. اختر موضوعًا أو راسلنا:', report: '📝 اقتراح / بلاغ', kinds: { oneri: '💡 اقتراح', istek: '🙋 طلب', hata: '🐞 خطأ', soru: '❓ سؤال' }, askKind: 'ماذا تريد أن ترسل؟', askBody: 'اشرح باختصار، واذكر الصفحة أو السورة أو الآية إن أمكن.', askContact: 'اترك بريدًا أو هاتفًا إن أردت الرد (اختياري). قل «تخطَّ» لتركه فارغًا. يصل بلاغك باسم {a}.', skip: 'تخطَّ', thanks: '✅ شكرًا لك! وصل بلاغك إلى فريقنا.', fail: 'تعذر الإرسال. يمكنك المراسلة بالبريد:', more: 'موضوع آخر:', open: 'المساعدة والأسئلة', close: 'إغلاق' },
  };
  // SSS: anahtar sözcükler (küçük harf, Türkçe karakterler sadeleştirilmiş) + cevap + bağlantılar
  const FAQ = [
    { k: 'nedir ne ise yarar hakkinda proje about what is', t: { tr: '🕌 Hafız Sarayı nedir?', en: '🕌 What is Hafız Sarayı?', ar: '🕌 ما قصر الحافظ؟' },
      a: { tr: 'Kur’an ezberini kolaylaştıran bir hafıza sarayı: her sure bir bina, her ayet bir kat, her kelime o katın duvarında. Ücretsiz, açık kaynak ve kâr amacı gütmez. Bir hocanın yerini tutmaz; ezberini bir hocaya dinlet.', en: 'A memory palace for memorising the Qur’an: every surah a building, every ayah a floor, every word on that floor’s walls. Free, open source and non-profit. It does not replace a teacher.', ar: 'قصر للذاكرة لتيسير حفظ القرآن: كل سورة مبنى وكل آية طابق وكل كلمة على جدار الطابق. مجاني ومفتوح المصدر وغير ربحي، ولا يغني عن المعلم.' },
      l: [['/#hakkinda', { tr: 'Hakkında', en: 'About', ar: 'من نحن' }], ['/simulasyon/', { tr: '▶ Uygulamayı aç', en: '▶ Open the app', ar: '▶ افتح التطبيق' }]] },
    { k: 'nasil baslarim basla kullanim ilk adim ileri how start use begin', t: { tr: '🧭 Nasıl başlarım?', en: '🧭 How do I start?', ar: '🧭 كيف أبدأ؟' },
      a: { tr: 'Uygulamayı aç ve ▶ İleri’ye bas. “Nereden devam edelim?” penceresinden bir liste seç (ör. Namaz sureleri) ya da kaldığın yerden devam et. Binaya gir, kata gir, kelimeleri sırayla oku.', en: 'Open the app and press ▶ Next. Choose a list (e.g. Prayer surahs) or continue where you left off, enter a building, then a floor, and read the words in order.', ar: 'افتح التطبيق واضغط ▶ التالي، واختر قائمة أو تابع من حيث توقفت، ثم ادخل المبنى والطابق واقرأ الكلمات بالترتيب.' },
      l: [['/#nasil', { tr: 'Dört adım', en: 'Four steps', ar: 'أربع خطوات' }], ['/simulasyon/', { tr: '▶ Başla', en: '▶ Start', ar: '▶ ابدأ' }]] },
    { k: 'ses calmiyor duyamiyorum dinle tilavet ses yok audio sound play listen not working', t: { tr: '🔊 Ses çalmıyor', en: '🔊 No sound', ar: '🔊 لا يوجد صوت' },
      a: { tr: 'Telefonun sessiz modda olmadığından ve ses seviyesinden emin ol (iPhone’da yan tuş). Sonra 🎧 Katı dinle’ye bas. İlk dokunuştan önce tarayıcı ses çalmaya izin vermez. Hâlâ yoksa sayfayı yenile; olmazsa bize bildir.', en: 'Check silent mode and volume (iPhone side switch), then press 🎧 Listen to floor. Browsers need a tap before playing sound. If it still fails, reload and tell us.', ar: 'تأكد من إيقاف الوضع الصامت ورفع الصوت، ثم اضغط 🎧 استمع إلى الطابق. إن استمرت المشكلة فحدّث الصفحة وأخبرنا.' },
      l: [['#report', { tr: '🐞 Hata bildir', en: '🐞 Report a bug', ar: '🐞 أبلغ عن خطأ' }]] },
    { k: 'oynatma listesi liste cuz namaz hatim playlist juz', t: { tr: '🎵 Oynatma listesi', en: '🎵 Playlists', ar: '🎵 قوائم التشغيل' },
      a: { tr: 'Listem → 🎵 Oynatma listem’den yeni liste aç, adını “3. cüzdayım” gibi değiştir, sure ya da cüz ekle. Hazır öneriler: Hatime başla, Namaz sureleri, 30. cüz, Kehf. Liste kaldığın yeri hatırlar.', en: 'My list → 🎵 My playlists: create a list, rename it, add surahs or a juz. Ready-made: Khatm, Prayer surahs, Juz 30, al-Kahf. It remembers where you left off.', ar: 'قائمتي ← 🎵 قوائم التشغيل: أنشئ قائمة وسمّها وأضف سورًا أو جزءًا، وتتذكر موضعك.' },
      l: [['/simulasyon/', { tr: '▶ Uygulamada dene', en: '▶ Try it', ar: '▶ جرّب' }]] },
    { k: 'renk yesil kirmizi turkuaz ezberledim calisiyorum zorlaniyorum isaret pin color mark learned', t: { tr: '🟢 Renkler ve işaretler', en: '🟢 Colours and marks', ar: '🟢 الألوان والعلامات' },
      a: { tr: '✅ Öğrendim yeşil, 📖 Çalışıyorum turkuaz, 🔴 Zorlanıyorum kırmızı, 📌 pin mor. Kelimeye, ayete veya sureye uygulayabilirsin; binalar ezberledikçe yeşile döner.', en: '✅ Learned green, 📖 Studying turquoise, 🔴 Struggling red, 📌 pin purple. Works on words, ayahs and surahs; buildings turn green as you memorise.', ar: '✅ حفظت أخضر، 📖 أدرس فيروزي، 🔴 صعب أحمر، 📌 تثبيت بنفسجي.' } },
    { k: 'veri yedek kayit kaybolur nerede telefon degistir backup data export import hfztdz', t: { tr: '💾 Verilerim ve yedek', en: '💾 My data & backup', ar: '💾 بياناتي والنسخ' },
      a: { tr: 'Erken erişimde veritabanı yok; ilerlemen bu cihazda tutulur. Menü → 💾 Yedekle’den .hfztdz dosyası indir, e-postayla gönder veya başka cihaza aktar.', en: 'In early access there is no account database; progress stays on this device. Menu → 💾 Backup to download a .hfztdz file, email it or import it elsewhere.', ar: 'لا توجد قاعدة بيانات للحسابات حاليًا؛ تقدمك على هذا الجهاز. القائمة ← 💾 نسخ احتياطي لتنزيل ملف ‎.hfztdz.' } },
    { k: 'dil ingilizce arapca turkce language english arabic', t: { tr: '🌐 Dil değiştirme', en: '🌐 Change language', ar: '🌐 تغيير اللغة' },
      a: { tr: 'Üst çubuktaki 🌐 düğmesi TR → EN → AR arasında geçer; Ayarlar’dan da seçebilirsin. Meal dili ayrıca ayarlanır (TR, EN veya ikisi).', en: 'The 🌐 button in the top bar switches TR → EN → AR; also in Settings. Meaning language is set separately.', ar: 'زر 🌐 في الشريط العلوي يبدّل بين التركية والإنجليزية والعربية.' } },
    { k: 'ucretli ucret para fiyat acik kaynak github lisans free price open source license', t: { tr: '💚 Ücretli mi? Açık kaynak mı?', en: '💚 Is it free? Open source?', ar: '💚 هل هو مجاني؟' },
      a: { tr: 'Tamamen ücretsiz ve kâr amacı gütmez. Kod MIT lisansıyla GitHub’da; katkıya açıktır.', en: 'Completely free and non-profit. Code is MIT-licensed on GitHub and open to contributions.', ar: 'مجاني تمامًا وغير ربحي، والشيفرة برخصة MIT على GitHub.' },
      l: [['https://github.com/izmgamestudios/hafiz-sarayi', { tr: '🐙 GitHub', en: '🐙 GitHub', ar: '🐙 GitHub' }], ['/#acik-kaynak', { tr: 'Açık kaynak', en: 'Open source', ar: 'مفتوح المصدر' }]] },
    { k: 'danisman ilahiyat hoca hafiz advisor theology teacher', t: { tr: '📚 Danışman olmak', en: '📚 Become an advisor', ar: '📚 كن مستشارًا' },
      a: { tr: 'İlahiyat mezunlarını, hafızları ve hocaları saygıyla aramıza bekliyoruz. Başvuru formunu doldur; danışman panelinden ayet bildirimlerini inceleyebilirsin.', en: 'We warmly invite theology graduates, hafizes and teachers. Fill in the form; advisors review reports in their own panel.', ar: 'نرحب بخريجي الشريعة والحفاظ والمعلمين. املأ النموذج، ويراجع المستشارون البلاغات في لوحتهم.' },
      l: [['/#danisman', { tr: 'Başvuru formu', en: 'Application form', ar: 'نموذج التقديم' }], ['/danisman/', { tr: 'Danışman paneli', en: 'Advisor panel', ar: 'لوحة المستشار' }]] },
    { k: 'gonullu kariyer is pozisyon katki volunteer career job contribute', t: { tr: '🤝 Gönüllü olmak', en: '🤝 Volunteer', ar: '🤝 تطوّع' },
      a: { tr: 'Geliştirici, 3D sanatçı, çevirmen, seslendirme, test ve topluluk gönüllüleri arıyoruz. Pozisyonlar sitedeki Kariyer bölümünde.', en: 'We need developers, 3D artists, translators, voice, testers and community volunteers. See Careers.', ar: 'نبحث عن مطورين وفنانين ومترجمين ومختبرين ومتطوعين. انظر قسم الوظائف.' },
      l: [['/#kariyer', { tr: 'Açık pozisyonlar', en: 'Open roles', ar: 'الأدوار المتاحة' }]] },
    { k: 'erken erisim beta test basvuru early access tester', t: { tr: '🚀 Erken erişim', en: '🚀 Early access', ar: '🚀 الوصول المبكر' },
      a: { tr: 'Yeni özellikleri ilk sen dene, çocuklarınla ya da anne babanla kullan ve bize anlat.', en: 'Try new features first, use them with your family and tell us how it went.', ar: 'جرّب المزايا الجديدة أولًا مع عائلتك وأخبرنا.' },
      l: [['/#erken-erisim', { tr: 'Başvur', en: 'Apply', ar: 'قدّم' }]] },
    { k: 'ayet hata meal yanlis okunus kelime yanlis duzelt ayet hatasi wrong translation mistake verse', t: { tr: '🐞 Ayette hata gördüm', en: '🐞 Mistake in an ayah', ar: '🐞 خطأ في آية' },
      a: { tr: 'Uygulamada 📜 Tam ayet penceresinde “🐞 Hata / öneri bildir”e bas: bildirim doğrudan danışmanlarımıza gider. Ya da burada “📝 Öneri / hata bildir”i kullan.', en: 'In the app, open 📜 Full ayah and press “🐞 Report”: it goes straight to our advisors. Or use “📝 Suggest / report” here.', ar: 'في التطبيق افتح 📜 الآية كاملة واضغط «🐞 أبلغ»، أو استخدم «📝 اقتراح / بلاغ» هنا.' },
      l: [['#report', { tr: '📝 Burada bildir', en: '📝 Report here', ar: '📝 أبلغ هنا' }]] },
    { k: 'secde besmele istiaze sadakallah edep secde ayeti sajda basmala', t: { tr: '۩ Besmele ve secde uyarıları', en: '۩ Basmala & sajda', ar: '۩ البسملة والسجدة' },
      a: { tr: 'Sure başında İstiâze ve Besmele okunur (Tevbe hariç), ortadan başlarken İstiâze. Okuma bitince “Sadakallâhülazîm” denir. Tilavet secdesi olan ayetlerde pembe uyarı çıkar ve okuma bir an durur.', en: 'Isti‘adha and Basmala at the start of a surah (except at-Tawbah), Isti‘adha when starting mid-surah, Sadaqallahu’l-‘azim at the end. Sajda ayahs show a pink warning and pause.', ar: 'الاستعاذة والبسملة في أول السورة (عدا التوبة)، وصدق الله العظيم عند الختام، وتنبيه عند آيات السجدة.' } },
    { k: 'telefon uygulama indir kur ana ekran android iphone install app phone', t: { tr: '📱 Telefona kurmak', en: '📱 Install on phone', ar: '📱 التثبيت على الهاتف' },
      a: { tr: 'Mağaza uygulaması henüz yok. Tarayıcıda siteyi açıp menüden “Ana ekrana ekle” dersen uygulama gibi açılır.', en: 'No store app yet. Open the site and use “Add to Home Screen” in your browser menu.', ar: 'لا يوجد تطبيق في المتجر بعد. افتح الموقع واختر «إضافة إلى الشاشة الرئيسية».' } },
    { k: 'hoca yerine gecer mi sadece uygulama ile hafiz replace teacher', t: { tr: '🤲 Hocanın yerini tutar mı?', en: '🤲 Does it replace a teacher?', ar: '🤲 هل يغني عن المعلم؟' },
      a: { tr: 'Hayır. Bu bir öğrenme ve tekrar aracıdır. Ezberini mutlaka bir hocaya dinlet; tecvid ve telaffuz için tilaveti dinle.', en: 'No. It is a learning and review tool. Always recite to a teacher.', ar: 'لا. هو أداة للتعلم والمراجعة؛ اعرض حفظك على معلم.' } },
    { k: 'iletisim mail telefon whatsapp linkedin ulas contact phone email', t: { tr: '✉️ İletişim', en: '✉️ Contact', ar: '✉️ تواصل' },
      a: { tr: 'Bize e-posta, WhatsApp veya LinkedIn’den ulaşabilirsin.', en: 'Reach us by email, WhatsApp or LinkedIn.', ar: 'تواصل معنا بالبريد أو واتساب أو لينكدإن.' },
      l: [['mailto:' + MAIL, { tr: '✉️ ' + MAIL, en: '✉️ ' + MAIL, ar: '✉️ ' + MAIL }], [WA, { tr: '💬 WhatsApp', en: '💬 WhatsApp', ar: '💬 واتساب' }], [LI, { tr: 'in LinkedIn', en: 'in LinkedIn', ar: 'in LinkedIn' }]] },
  ];
  const norm = s => String(s).toLocaleLowerCase('tr').replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİ]/g, 'i').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').replace(/[âàá]/g, 'a').replace(/[îí]/g, 'i').replace(/[ûú]/g, 'u').replace(/[^a-z0-9\u0600-\u06ff ]+/g, ' ');
  function best(q){
    const w = norm(q).split(/\s+/).filter(x => x.length > 2);
    let top = null, sc = 0;
    for (const f of FAQ){
      const keys = norm(f.k + ' ' + Object.values(f.t).join(' ')).split(/\s+/);
      let s = 0; for (const x of w) if (keys.some(k => k.startsWith(x) || x.startsWith(k) && k.length > 3)) s++;
      if (s > sc){ sc = s; top = f; }
    }
    return sc ? top : null;
  }
  const css = `
  #hbBtn{position:fixed;inset-inline-end:16px;bottom:16px;z-index:80;display:inline-flex;align-items:center;gap:8px;min-height:52px;border:0;border-radius:999px;background:var(--primary,#0e6b4f);color:var(--on-primary,#fff);font:600 15px var(--font-sans,'Inter'),system-ui,sans-serif;padding:0 20px;box-shadow:0 10px 30px rgba(0,0,0,.28);cursor:pointer;transition:transform .18s}
  #hbBtn:hover{transform:translateY(-2px)}#hbBtn svg,#hb header svg{width:20px;height:20px}
  #hbBtn:focus-visible,#hb :focus-visible{outline:3px solid var(--ring,#e2b857);outline-offset:3px}
  @media (prefers-reduced-motion:reduce){#hbBtn{transition:none}#hbBtn:hover{transform:none}}
  #hb{position:fixed;inset-inline-end:16px;bottom:16px;z-index:81;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 32px));background:#10231c;color:#eef4f1;border:1px solid rgba(255,255,255,.14);border-radius:18px;box-shadow:0 20px 60px #000a;display:none;flex-direction:column;overflow:hidden;font:15px/1.55 var(--font-sans,'Inter'),system-ui,sans-serif}
  #hb.show{display:flex}
  #hb header{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#0e2a20;border-bottom:1px solid rgba(255,255,255,.1)}
  #hb header b{flex:1}#hb header button{display:grid;place-items:center;width:44px;height:44px;background:none;border:0;color:inherit;cursor:pointer;border-radius:10px}
  #hbLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
  .hbm{max-width:88%;padding:8px 11px;border-radius:14px;white-space:pre-wrap}
  .hbm.bot{background:#183528;align-self:flex-start;border-end-start-radius:4px}
  .hbm.me{background:#e2b857;color:#1a1405;align-self:flex-end;border-end-end-radius:4px}
  .hbl{display:flex;flex-wrap:wrap;gap:6px}
  .hbl a,.hbl button{font:inherit;font-size:14px;min-height:36px;display:inline-flex;align-items:center;text-decoration:none;color:#ffe9a8;background:#13281f;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:.3em .85em;cursor:pointer}
  #hb form{display:flex;gap:6px;padding:10px;border-top:1px solid rgba(255,255,255,.1)}
  #hb input{flex:1;min-height:44px;font:inherit;color:inherit;background:#0b1713;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:.6em .8em}
  #hb form button{font:inherit;font-weight:600;border:0;border-radius:12px;background:#e2b857;color:#1a1405;padding:0 .9em;cursor:pointer}
  @media (prefers-color-scheme:light){html:not([data-theme=dark]) #hb{background:#fff;color:#13201a}html:not([data-theme=dark]) #hb header{background:#eef5f1}html:not([data-theme=dark]) .hbm.bot{background:#eef5f1}html:not([data-theme=dark]) .hbl a,html:not([data-theme=dark]) .hbl button{background:#fff;color:#7a5600}html:not([data-theme=dark]) #hb input{background:#f6f8f7}}
  html[data-theme=light] #hb{background:#fff;color:#13201a}html[data-theme=light] #hb header{background:#eef5f1}html[data-theme=light] .hbm.bot{background:#eef5f1}html[data-theme=light] .hbl a,html[data-theme=light] .hbl button{background:#fff;color:#7a5600}html[data-theme=light] #hb input{background:#f6f8f7}`;
  const ICON = n => `<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><use href="/assets/icons.svg#i-${n}"/></svg>`;
  let box, log, inp, flow = null, started = false;
  function build(withBtn){
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('section'); box.id = 'hb'; box.setAttribute('aria-label', 'Yardım');
    box.innerHTML = '<header>' + ICON('message-circle') + '<b></b><button type="button" aria-label="Kapat">' + ICON('x') + '</button></header><div id="hbLog" aria-live="polite"></div><form><input autocomplete="off"><button type="submit"></button></form>';
    document.body.appendChild(box);
    log = box.querySelector('#hbLog'); inp = box.querySelector('input');
    box.querySelector('header button').onclick = close;
    box.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; inp.value = ''; say(v, 'me'); answer(v); };
    if (withBtn){ const b = document.createElement('button'); b.id = 'hbBtn'; b.onclick = open; document.body.appendChild(b); }
    relabel();
  }
  function relabel(){
    const u = U[lang()]; if (!box) return;
    box.querySelector('header b').textContent = u.title; inp.placeholder = u.ph; box.querySelector('form button').textContent = u.send;
    box.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    const b = document.getElementById('hbBtn'); if (b){ b.innerHTML = ICON('message-circle') + '<span></span>'; b.querySelector('span').textContent = u.open; }
  }
  function say(text, who = 'bot'){ const m = document.createElement('div'); m.className = 'hbm ' + who; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function chips(items){
    const c = document.createElement('div'); c.className = 'hbl';
    items.forEach(([label, act]) => {
      let e;
      if (typeof act === 'string' && act !== '#report'){ e = document.createElement('a'); e.href = act; if (/^https?:/.test(act)) { e.target = '_blank'; e.rel = 'noopener'; } }
      else { e = document.createElement('button'); e.type = 'button'; e.onclick = act === '#report' ? startReport : act; }
      e.textContent = String(label).replace(/^(?:[\p{Extended_Pictographic}\uFE0F\u200D]+\s*)+/u, ''); c.appendChild(e);
    });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  function topics(){ const l = lang(); chips([...FAQ.slice(0, 8).map(f => [f.t[l], () => { say(f.t[l], 'me'); reply(f); }]), [U[l].report, '#report']]); }
  function reply(f){ const l = lang(); say(f.a[l] || f.a.tr); if (f.l) chips(f.l.map(([h, t]) => [t[l] || t.tr, h])); chips([[U[l].more, () => topics()], [U[l].report, '#report']]); }
  function answer(q){
    const l = lang();
    if (flow) return flowStep(q);
    const f = best(q);
    if (f) reply(f);
    else { say(U[l].none); chips([[U[l].report, '#report'], ['✉️ ' + MAIL, 'mailto:' + MAIL], ['💬 WhatsApp', WA]]); topics(); }
  }
  function startReport(){
    const l = lang(); flow = { step: 'kind' }; say(U[l].askKind);
    chips(Object.entries(U[l].kinds).map(([k, t]) => [t, () => { say(t, 'me'); flow = { step: 'body', kind: k }; say(U[l].askBody); inp.focus(); }]));
  }
  async function flowStep(v){
    const l = lang();
    if (flow.step === 'kind'){ flow = { step: 'body', kind: 'oneri' }; }
    if (flow.step === 'body'){ flow.body = v.slice(0, 3000); flow.step = 'contact'; say(U[l].askContact.replace('{a}', ANON)); chips([[U[l].skip, () => { say(U[l].skip, 'me'); flowStep(''); }]]); return; }
    if (flow.step === 'contact'){
      const data = { anon: ANON, kind: flow.kind, body: flow.body, contact: (v === U[l].skip ? '' : v).slice(0, 160), page: location.pathname + location.hash, lang: l };
      flow = null;
      try {
        const r = await fetch('/pb/api/collections/feedback/records', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        say(U[l].thanks); chips([[U[l].more, () => topics()]]);
      } catch {
        say(U[l].fail);
        chips([['✉️ ' + MAIL, `mailto:${MAIL}?subject=${encodeURIComponent('Hafız Sarayı: ' + data.kind)}&body=${encodeURIComponent(data.body + (data.contact ? '\n\n' + data.contact : ''))}`]]);
      }
    }
  }
  function open(){ if (!box) build(false); box.classList.add('show'); const b = document.getElementById('hbBtn'); if (b) b.style.display = 'none'; relabel(); if (!started){ started = true; say(U[lang()].hi); topics(); } setTimeout(() => inp.focus(), 50); }
  function close(){ box.classList.remove('show'); const b = document.getElementById('hbBtn'); if (b) b.style.display = ''; }
  window.HafizBot = { open, close, relabel, anon: ANON, report: () => { open(); startReport(); } };
  const s = document.currentScript, auto = !s || s.dataset.launcher !== 'off';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => build(auto)); else build(auto);
})();
