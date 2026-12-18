/// <reference path="../pb_data/types.d.ts" />
// Anonim kullanım kayıtları (yalnızca çerez onayı verenler), tester rolü, bildirimlerde anonim ad
migrate((app) => {
  const ADMIN = '@request.auth.role = "admin"';
  const users = app.findCollectionByNameOrId("users");
  const role = users.fields.getByName("role");
  role.values = ["admin", "danisman", "editor", "tester"];
  app.save(users);

  const fb = app.findCollectionByNameOrId("feedback");
  fb.fields.add(new TextField({ name: "anon", max: 20 }));
  fb.fields.add(new RelationField({ name: "user", collectionId: users.id, maxSelect: 1, cascadeDelete: false }));
  fb.listRule = ADMIN + ' || (@request.auth.id != "" && user = @request.auth.id)';
  fb.viewRule = fb.listRule;
  app.save(fb);

  const rep = app.findCollectionByNameOrId("reports");
  rep.fields.add(new TextField({ name: "anon", max: 20 }));
  app.save(rep);

  const act = new Collection({
    type: "base", name: "activity",
    listRule: ADMIN, viewRule: ADMIN, createRule: "", updateRule: null, deleteRule: ADMIN,
    fields: [
      { name: "anon", type: "text", required: true, max: 20, pattern: "^anonim[0-9]{4,6}$" },
      { name: "sid", type: "text", required: true, max: 24, pattern: "^[a-z0-9]{6,24}$" },
      { name: "sec", type: "number", min: 0, max: 900, onlyInt: true },
      { name: "clicks", type: "number", min: 0, max: 5000, onlyInt: true },
      { name: "views", type: "json", maxSize: 3000 },
      { name: "surahs", type: "json", maxSize: 6000 },
      { name: "path", type: "text", max: 120 },
      { name: "lang", type: "text", max: 5 },
      { name: "device", type: "select", values: ["mobile", "tablet", "desktop"], maxSelect: 1 },
      { name: "created", type: "autodate", onCreate: true },
    ],
    indexes: ["CREATE INDEX idx_activity_created ON activity (created)", "CREATE INDEX idx_activity_anon ON activity (anon)"],
  });
  app.save(act);
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId("activity")); } catch (_) {}
});
