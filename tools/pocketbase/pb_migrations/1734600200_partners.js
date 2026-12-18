/// <reference path="../pb_data/types.d.ts" />
// İş birlikçiler, yatırımcılar, referans kurumlar, sponsorlar, destekçiler (logo, url, açıklama)
migrate((app) => {
  const ADMIN = '@request.auth.role = "admin"';
  const c = new Collection({
    type: "base", name: "partners",
    listRule: 'active = true || ' + ADMIN, viewRule: 'active = true || ' + ADMIN, createRule: ADMIN, updateRule: ADMIN, deleteRule: ADMIN,
    fields: [
      { name: "name", type: "text", required: true, max: 120 },
      { name: "category", type: "select", required: true, values: ["is_birligi", "yatirimci", "referans", "sponsor", "destekci"], maxSelect: 1 },
      { name: "logo", type: "file", maxSelect: 1, maxSize: 2097152, mimeTypes: ["image/png", "image/jpeg", "image/svg+xml", "image/webp"], thumbs: ["240x120f"] },
      { name: "url", type: "url" },
      { name: "desc_tr", type: "text", max: 400 }, { name: "desc_en", type: "text", max: 400 }, { name: "desc_ar", type: "text", max: 400 },
      { name: "active", type: "bool" }, { name: "order", type: "number" },
      { name: "created", type: "autodate", onCreate: true }, { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(c);
}, (app) => { try { app.delete(app.findCollectionByNameOrId("partners")); } catch (_) {} });
