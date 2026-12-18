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
  if (!e.hasSuperuserAuth()) e.record.set("status", "yeni");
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
