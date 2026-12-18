/// <reference path="../pb_data/types.d.ts" />
// Hafız Sarayı ilk şema. Kurallar: herkes başvuru/hata bildirimi oluşturabilir; okuma ve düzenleme yalnızca yönetici/danışman.
migrate((app) => {
  const ADMIN = '@request.auth.role = "admin"';
  const STAFF = '(@request.auth.role = "admin" || @request.auth.role = "danisman")';

  // kullanıcılara rol
  const users = app.findCollectionByNameOrId("users");
  users.fields.add(new SelectField({ name: "role", values: ["admin", "danisman", "editor"], maxSelect: 1 }));
  users.fields.add(new TextField({ name: "uzmanlik", max: 200 }));
  users.listRule = ADMIN + ' || id = @request.auth.id';
  users.viewRule = ADMIN + ' || id = @request.auth.id';
  users.createRule = null;                 // kayıt kapalı: kullanıcıları yönetici oluşturur
  users.updateRule = ADMIN + ' || id = @request.auth.id';
  users.deleteRule = ADMIN;
  app.save(users);

  const positions = new Collection({
    type: "base", name: "positions",
    listRule: 'active = true || ' + ADMIN, viewRule: 'active = true || ' + ADMIN,
    createRule: ADMIN, updateRule: ADMIN, deleteRule: ADMIN,
    fields: [
      { name: "icon", type: "text", max: 8 },
      { name: "title_tr", type: "text", required: true, max: 120 }, { name: "title_en", type: "text", max: 120 }, { name: "title_ar", type: "text", max: 120 },
      { name: "desc_tr", type: "text", max: 600 }, { name: "desc_en", type: "text", max: 600 }, { name: "desc_ar", type: "text", max: 600 },
      { name: "tags", type: "json", maxSize: 2000 },
      { name: "active", type: "bool" }, { name: "order", type: "number" },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(positions);

  const applications = new Collection({
    type: "base", name: "applications",
    listRule: ADMIN, viewRule: ADMIN, createRule: "", /* herkes başvurabilir; durum hook ile "yeni" */ updateRule: ADMIN, deleteRule: ADMIN,
    fields: [
      { name: "kind", type: "select", required: true, values: ["erken_erisim", "danisman", "gonullu"], maxSelect: 1 },
      { name: "name", type: "text", required: true, max: 80 },
      { name: "email", type: "email", required: true },
      { name: "position", type: "relation", collectionId: positions.id, maxSelect: 1, cascadeDelete: false },
      { name: "details", type: "json", maxSize: 6000 },
      { name: "message", type: "text", max: 2000 },
      { name: "lang", type: "text", max: 5 },
      { name: "status", type: "select", values: ["yeni", "incelendi", "kabul", "red"], maxSelect: 1 },
      { name: "admin_note", type: "text", max: 2000 },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(applications);

  const reports = new Collection({
    type: "base", name: "reports",
    listRule: STAFF, viewRule: STAFF, createRule: "", /* herkes bildirebilir; durum hook ile "acik" */ updateRule: STAFF, deleteRule: ADMIN,
    fields: [
      { name: "surah", type: "number", required: true, min: 1, max: 114, onlyInt: true },
      { name: "ayah", type: "number", min: 0, max: 286, onlyInt: true },
      { name: "word", type: "number", min: 0, max: 200, onlyInt: true },
      { name: "kind", type: "select", required: true, values: ["meal", "okunus", "sembol", "tefsir", "uyari", "ses", "diger"], maxSelect: 1 },
      { name: "body", type: "text", required: true, max: 2000 },
      { name: "contact", type: "text", max: 120 },
      { name: "status", type: "select", values: ["acik", "inceleniyor", "cozuldu", "reddedildi"], maxSelect: 1 },
      { name: "assignee", type: "relation", collectionId: users.id, maxSelect: 1, cascadeDelete: false },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(reports);

  const reviews = new Collection({
    type: "base", name: "reviews",
    listRule: STAFF, viewRule: STAFF, createRule: STAFF + ' && @request.body.author = @request.auth.id', updateRule: ADMIN + ' || author = @request.auth.id', deleteRule: ADMIN,
    fields: [
      { name: "report", type: "relation", collectionId: reports.id, maxSelect: 1, cascadeDelete: true, required: true },
      { name: "author", type: "relation", collectionId: users.id, maxSelect: 1, cascadeDelete: false, required: true },
      { name: "decision", type: "select", values: ["onay", "duzeltme", "red", "not"], maxSelect: 1, required: true },
      { name: "body", type: "text", required: true, max: 3000 },
      { name: "source", type: "text", max: 300 },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(reviews);

  const announcements = new Collection({
    type: "base", name: "announcements",
    listRule: 'published = true || ' + ADMIN, viewRule: 'published = true || ' + ADMIN, createRule: ADMIN, updateRule: ADMIN, deleteRule: ADMIN,
    fields: [
      { name: "title_tr", type: "text", required: true, max: 160 }, { name: "title_en", type: "text", max: 160 }, { name: "title_ar", type: "text", max: 160 },
      { name: "body_tr", type: "text", max: 3000 }, { name: "body_en", type: "text", max: 3000 }, { name: "body_ar", type: "text", max: 3000 },
      { name: "published", type: "bool" },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(announcements);

  // örnek gönüllü pozisyonlar (yönetim panelinden düzenlenir)
  const seed = [
    ["🧑‍💻", "Frontend / three.js geliştirici", "Frontend / three.js developer", "مطور واجهات / three.js", "3D sahne, performans, mobil uyum.", "3D scene, performance, mobile.", "المشهد ثلاثي الأبعاد والأداء والجوال.", ["JavaScript", "three.js"]],
    ["🗄", "Backend geliştirici", "Backend developer", "مطور خلفية", "Veritabanı, giriş, yönetim ve danışman paneli.", "Database, sign-in, admin and advisor panels.", "قاعدة البيانات وتسجيل الدخول ولوحات الإدارة.", ["PocketBase", "Node / Go"]],
    ["🎨", "Low-poly 3D sanatçı", "Low-poly 3D artist", "فنان ثلاثي الأبعاد", "Ayetlerdeki nesneler için sade modeller (canlı tasviri yok).", "Simple models for objects in ayahs (no depiction of beings).", "نماذج بسيطة لأشياء في الآيات.", ["Blender"]],
    ["📚", "İlahiyat danışmanı", "Theology advisor", "مستشار شرعي", "Sembol, tefsir ve uyarıların doğruluğunu gözden geçirme.", "Review symbols, tafsir and reminders for accuracy.", "مراجعة الرموز والتفسير والتنبيهات.", ["İlahiyat", "Tefsir"]],
    ["🌐", "Çevirmen / dil editörü", "Translator / language editor", "مترجم / محرر لغوي", "İngilizce ve Arapça arayüz metinleri, Latin harf okunuşları.", "English and Arabic UI text, transliteration.", "نصوص الواجهة بالإنجليزية والعربية.", ["EN", "AR"]],
    ["🎙", "Seslendirme gönüllüsü", "Voice volunteer", "متطوع للتعليق الصوتي", "Türkçe ve İngilizce meal için doğal erkek sesi.", "Natural male voice for Turkish and English translations.", "صوت رجالي طبيعي لقراءة المعاني.", ["Ses"]],
    ["🧪", "Test ve erişilebilirlik", "Testing & accessibility", "الاختبار وإمكانية الوصول", "Çocuklar ve yaşlılarla deneme, hata raporu.", "Try it with children and the elderly, report bugs.", "التجربة مع الأطفال وكبار السن.", ["QA"]],
    ["📣", "Topluluk gönüllüsü", "Community volunteer", "متطوع مجتمعي", "Cami, Kur’an kursu ve okullarda tanıtım.", "Introduce it at mosques, Qur’an courses and schools.", "التعريف في المساجد ودور التحفيظ والمدارس.", ["Topluluk"]],
    ["🎬", "Video / içerik üreticisi", "Video / content creator", "صانع محتوى", "Kısa tanıtım videoları ve kullanım rehberleri.", "Short promo videos and how-to guides.", "فيديوهات قصيرة وأدلة استخدام.", ["Video"]],
  ];
  seed.forEach((r, i) => {
    const rec = new Record(positions);
    rec.set("icon", r[0]); rec.set("title_tr", r[1]); rec.set("title_en", r[2]); rec.set("title_ar", r[3]);
    rec.set("desc_tr", r[4]); rec.set("desc_en", r[5]); rec.set("desc_ar", r[6]); rec.set("tags", r[7]);
    rec.set("active", true); rec.set("order", i + 1);
    app.save(rec);
  });
}, (app) => {
  for (const n of ["reviews", "reports", "applications", "positions", "announcements"]) {
    try { app.delete(app.findCollectionByNameOrId(n)); } catch (_) {}
  }
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("role"); users.fields.removeByName("uzmanlik");
  app.save(users);
});
