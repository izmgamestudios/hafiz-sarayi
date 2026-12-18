/// <reference path="../pb_data/types.d.ts" />
// Sohbet botundan ve siteden gelen öneri / istek / hata / soru bildirimleri
migrate((app) => {
  const ADMIN = '@request.auth.role = "admin"';
  const c = new Collection({
    type: "base", name: "feedback",
    listRule: ADMIN, viewRule: ADMIN, createRule: "", updateRule: ADMIN, deleteRule: ADMIN,
    fields: [
      { name: "kind", type: "select", required: true, values: ["oneri", "istek", "hata", "soru"], maxSelect: 1 },
      { name: "body", type: "text", required: true, max: 3000 },
      { name: "contact", type: "text", max: 160 },
      { name: "page", type: "text", max: 300 },
      { name: "lang", type: "text", max: 5 },
      { name: "status", type: "select", values: ["yeni", "incelendi", "planlandi", "yapildi", "red"], maxSelect: 1 },
      { name: "admin_note", type: "text", max: 2000 },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(c);
}, (app) => { try { app.delete(app.findCollectionByNameOrId("feedback")); } catch (_) {} });
