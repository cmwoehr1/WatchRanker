/* Database writes, one at a time per document. */
"use strict";

/* ---------- writes (one at a time per document) ---------- */
const chains = {};
function write(path, data){
  if (!S.db) { toast("Your journal isn't connected, so changes can't be saved.", true); return Promise.reject({code:"none"}); }
  const run = () => data === null ? S.db.doc(path).delete() : S.db.doc(path).set(data);
  const p = (chains[path] || Promise.resolve()).catch(() => {}).then(run);
  chains[path] = p;
  return p.catch(e => { toast(errMsg(e), true); throw e; });
}
function plain(obj){ const d = structuredClone(obj); delete d.id; return d; }
async function mutate(kind, id, fn){
  const map = kind === "brand" ? S.brands : S.watches;
  const cur = map.get(id); if (!cur) return;
  const d = plain(cur); fn(d); d.updatedAt = Date.now();
  await write((kind === "brand" ? "brands/" : "watches/") + id, d);
}
