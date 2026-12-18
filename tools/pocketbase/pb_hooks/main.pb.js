/// <reference path="../pb_data/types.d.ts" />
// Başvuru / hata bildirimi: durumu sunucu belirler, yöneticiye e-posta gider (SMTP ayarlıysa)

onRecordCreateRequest((e) => {
  if (!e.hasSuperuserAuth()) e.record.set("status", "yeni");
  e.next();
}, "applications");

onRecordCreateRequest((e) => {
  if (!e.hasSuperuserAuth()) { e.record.set("status", "acik"); e.record.set("assignee", ""); }
  e.next();
}, "reports");

onRecordAfterCreateSuccess((e) => {
  const { notify } = require(`${__hooks}/notify.js`);
  const r = e.record;
  notify("Hafız Sarayı: yeni başvuru (" + r.getString("kind") + ")", [
    ["Tür", r.getString("kind")], ["Ad", r.getString("name")], ["E-posta", r.getString("email")],
    ["Mesaj", r.getString("message")], ["Ayrıntı", JSON.stringify(r.get("details"))],
  ]);
  e.next();
}, "applications");

onRecordAfterCreateSuccess((e) => {
  const { notify } = require(`${__hooks}/notify.js`);
  const r = e.record;
  notify("Hafız Sarayı: yeni hata bildirimi " + r.getInt("surah") + ":" + r.getInt("ayah"), [
    ["Sure:Ayet", r.getInt("surah") + ":" + r.getInt("ayah")], ["Tür", r.getString("kind")], ["Bildirim", r.getString("body")], ["İletişim", r.getString("contact")],
  ]);
  e.next();
}, "reports");

onRecordCreateRequest((e) => {
  if (!e.hasSuperuserAuth()) {
    e.record.set("status", "yeni");
    // geri bildirim yalnızca giriş yapan kişinin kendi hesabına bağlanabilir
    if (!e.auth || e.auth.id !== e.record.getString("user")) e.record.set("user", "");
  }
  e.next();
}, "feedback");

onRecordAfterCreateSuccess((e) => {
  const { notify } = require(`${__hooks}/notify.js`);
  const r = e.record;
  notify("Hafız Sarayı: yeni " + r.getString("kind") + " bildirimi", [
    ["Tür", r.getString("kind")], ["Metin", r.getString("body")], ["İletişim", r.getString("contact")], ["Sayfa", r.getString("page")],
  ]);
  e.next();
}, "feedback");

// Anonim etkinlik: alanları sadeleştir (yalnızca sayılar ve "sure:ayet" anahtarları)
onRecordCreateRequest((e) => {
  const clean = (o, re, max) => { const out = {}; let n = 0; try { for (const k in (o || {})) { if (n >= max) break; const v = Math.max(0, Math.min(900, Math.round(Number(o[k]) || 0))); if (re.test(k) && v > 0) { out[k] = v; n++; } } } catch (_) {} return out; };
  const r = e.record;
  const parse = (f) => { try { const v = JSON.parse(r.getString(f) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (_) { return {}; } };
  r.set("views", clean(parse("views"), /^[a-z:]{2,30}$/, 30));
  r.set("surahs", clean(parse("surahs"), /^\d{1,3}:\d{1,3}$/, 120));
  e.next();
}, "activity");

// Raporlar: günlük / haftalık / aylık. Yalnızca yönetici (superuser) okuyabilir.
routerAdd("GET", "/api/hafiz/stats", (e) => {
  const range = String(e.request.url.query().get("range") || "day");
  const cfg = { day: { days: 30, fmt: "%Y-%m-%d" }, week: { days: 84, fmt: "%Y-W%W" }, month: { days: 365, fmt: "%Y-%m" } }[range] || { days: 30, fmt: "%Y-%m-%d" };
  const from = new Date(Date.now() - cfg.days * 864e5).toISOString().replace("T", " ").slice(0, 19);
  const db = $app.db();
  const q = (sql, model, params) => { const rows = arrayOf(new DynamicModel(model)); db.newQuery(sql).bind(params || { from: from }).all(rows); return rows; };
  const series = q("SELECT strftime('" + cfg.fmt + "', created) AS b, COUNT(DISTINCT anon) AS users, COUNT(DISTINCT sid) AS sessions, COALESCE(SUM(sec),0) AS sec, COALESCE(SUM(clicks),0) AS clicks FROM activity WHERE created >= {:from} GROUP BY b ORDER BY b", { b: "", users: 0, sessions: 0, sec: 0, clicks: 0 });
  const tot = q("SELECT COUNT(DISTINCT anon) AS users, COUNT(DISTINCT sid) AS sessions, COALESCE(SUM(sec),0) AS sec, COALESCE(SUM(clicks),0) AS clicks FROM activity WHERE created >= {:from}", { users: 0, sessions: 0, sec: 0, clicks: 0 })[0];
  const fresh = q("SELECT COUNT(*) AS n FROM (SELECT anon, MIN(created) AS f FROM activity GROUP BY anon) WHERE f >= {:from}", { n: 0 })[0];
  const surahs = q("SELECT CAST(substr(j.key, 1, instr(j.key, ':') - 1) AS INTEGER) AS s, SUM(j.value) AS sec FROM activity, json_each(activity.surahs) AS j WHERE activity.created >= {:from} GROUP BY s ORDER BY sec DESC LIMIT 15", { s: 0, sec: 0 });
  const views = q("SELECT j.key AS v, SUM(j.value) AS sec FROM activity, json_each(activity.views) AS j WHERE activity.created >= {:from} GROUP BY v ORDER BY sec DESC LIMIT 15", { v: "", sec: 0 });
  const devices = q("SELECT COALESCE(device,'') AS k, COUNT(DISTINCT anon) AS users FROM activity WHERE created >= {:from} GROUP BY k ORDER BY users DESC", { k: "", users: 0 });
  const langs = q("SELECT COALESCE(lang,'') AS k, COUNT(DISTINCT anon) AS users FROM activity WHERE created >= {:from} GROUP BY k ORDER BY users DESC", { k: "", users: 0 });
  const visitors = q("SELECT anon, MIN(created) AS first, MAX(created) AS last, COUNT(DISTINCT sid) AS sessions, COALESCE(SUM(sec),0) AS sec, COALESCE(SUM(clicks),0) AS clicks FROM activity WHERE created >= {:from} GROUP BY anon ORDER BY last DESC LIMIT 200", { anon: "", first: "", last: "", sessions: 0, sec: 0, clicks: 0 });
  return e.json(200, { range: range, from: from, totals: tot, newUsers: fresh.n, series: series, surahs: surahs, views: views, devices: devices, langs: langs, visitors: visitors });
}, $apis.requireSuperuserAuth());

// Tek bir anonimin geçmişi (yönetici)
routerAdd("GET", "/api/hafiz/visitor/{anon}", (e) => {
  const anon = String(e.request.pathValue("anon") || "");
  if (!/^anonim[0-9]{4,6}$/.test(anon)) return e.json(400, { message: "geçersiz" });
  const rows = arrayOf(new DynamicModel({ day: "", sessions: 0, sec: 0, clicks: 0, path: "", lang: "", device: "" }));
  $app.db().newQuery("SELECT date(created) AS day, COUNT(DISTINCT sid) AS sessions, SUM(sec) AS sec, SUM(clicks) AS clicks, MAX(path) AS path, MAX(lang) AS lang, MAX(device) AS device FROM activity WHERE anon = {:a} GROUP BY day ORDER BY day DESC LIMIT 120").bind({ a: anon }).all(rows);
  const sur = arrayOf(new DynamicModel({ k: "", sec: 0 }));
  $app.db().newQuery("SELECT j.key AS k, SUM(j.value) AS sec FROM activity, json_each(activity.surahs) AS j WHERE activity.anon = {:a} GROUP BY k ORDER BY sec DESC LIMIT 30").bind({ a: anon }).all(sur);
  const fb = arrayOf(new DynamicModel({ id: "", kind: "", body: "", status: "", created: "" }));
  $app.db().newQuery("SELECT id, kind, body, status, created FROM feedback WHERE anon = {:a} ORDER BY created DESC LIMIT 50").bind({ a: anon }).all(fb);
  return e.json(200, { anon: anon, days: rows, ayahs: sur, feedback: fb });
}, $apis.requireSuperuserAuth());

// Saklama süresi: anonim etkinlik kayıtları 12 aydan eskiyse her gece silinir
cronAdd("hafiz_activity_cleanup", "30 3 * * *", () => {
  try { $app.db().newQuery("DELETE FROM activity WHERE created < datetime('now', '-365 days')").execute(); }
  catch (err) { $app.logger().warn("etkinlik temizliği başarısız", "error", String(err)); }
});
