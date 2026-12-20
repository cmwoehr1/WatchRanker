/* Connects to the database and starts the app. Loaded last. */
"use strict";

/* Brands = stored docs + estimated popularity (config/popularity) where the brand has no score of its own */
S.rawBrands = []; S.popDefaults = {};
function mergeBrands(){
  S.brands = new Map(S.rawBrands.map(d => {
    const b = {id:d.id, ...d.data()};
    if (num(b.popularity) == null && num(S.popDefaults[d.id]) != null) b.popularity = S.popDefaults[d.id];
    return [d.id, b];
  }));
}

/* ---------- connect ---------- */
const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
let renderQ = false;
const queueRender = () => { if (renderQ) return; renderQ = true; requestAnimationFrame(() => { renderQ = false; render(); }); };
(async () => {
  const slow = setTimeout(() => { if (!(S.got.brands && S.got.watches) && S.status !== "nodb") { S.status = "slow"; render(); } }, 10000);
  const [db, user] = await Promise.all([use("db"), use("user")]);
  if (!db) { clearTimeout(slow); S.status = "nodb"; render(); return; }
  S.db = db;
  S.canEdit = (await user?.canEdit?.().catch(() => false)) ?? false;
  if (S.canEdit) { editBtn.hidden = false; S.edit = lsGet("wj-edit") === "1"; editBtn.setAttribute("aria-pressed", S.edit); }
  use("assets").then(a => { S.assets = a; if (S.edit) queueRender(); });
  use("downloads").then(d => { S.downloads = d; });
  const onErr = e => { if (e?.code !== "revoked") toast("Lost the connection to your journal. Reload the page to reconnect.", true); };
  const done = () => { if (S.got.brands && S.got.watches) { clearTimeout(slow); S.status = "ready"; } };
  db.collection("brands").onSnapshot(snap => {
    S.rawBrands = snap.docs; mergeBrands();
    if (!snap.metadata.fromCache || snap.size) S.got.brands = true; done(); queueRender();
  }, onErr);
  db.collection("watches").onSnapshot(snap => {
    S.watches = new Map(snap.docs.map(d => [d.id, {id:d.id, ...d.data()}]));
    if (!snap.metadata.fromCache || snap.size) S.got.watches = true; done(); queueRender();
  }, onErr);
  db.doc("config/popularity").onSnapshot(snap => {
    S.popDefaults = snap.exists ? (snap.data().scores || {}) : {}; mergeBrands(); queueRender();
  }, () => {});
  db.doc("config/fields").onSnapshot(snap => {
    const f = snap.exists ? snap.data().fields : null;
    S.fields = Array.isArray(f) ? f : DEFAULT_FIELDS; queueRender();
  }, () => {});
})();
render();
