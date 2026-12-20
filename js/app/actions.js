/* Click dispatch for every data-act button. */
"use strict";

/* ---------- action dispatch ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const a = el.dataset.act, d = el.dataset;
  switch (a) {
    case "home-sort": S.homeSort = d.k; lsSet("wj-sort", d.k); render(); break;
    case "home-view": S.homeView = d.k; lsSet("wj-view", d.k); app.querySelectorAll('[data-act="home-view"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.k === d.k)); renderBrandList(); break;
    case "board-more": if (S.boardOpen.has(d.k)) S.boardOpen.delete(d.k); else S.boardOpen.add(d.k); renderBrandList(); break;
    case "brand-sort": S.brandSort = d.k; app.querySelectorAll('[data-act="brand-sort"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.k === d.k)); renderWatchTable(d.id); break;
    case "era": S.fakesEra[d.id] = d.k; render(); break;
    case "brand-add": brandForm(null); break;
    case "brand-edit": brandForm(S.brands.get(d.id)); break;
    case "brand-del": deleteBrand(d.id); break;
    case "watch-add": watchForm(null, d.brand); break;
    case "watch-edit": watchForm(S.watches.get(d.id)); break;
    case "watch-del": deleteWatch(d.id); break;
    case "fields": fieldsManager(); break;
    case "tip-add": tipForm(d.s); break;
    case "tip-edit": tipForm(d.s, +d.i); break;
    case "tip-up": { const t = tipsTarget(d.s), i = +d.i; mutate(t.kind, t.id, x => { const arr = [...t.get(x)]; [arr[i-1], arr[i]] = [arr[i], arr[i-1]]; t.set(x, arr); }).catch(() => {}); break; }
    case "tip-del": { const t = tipsTarget(d.s), i = +d.i; confirmBox({title:"Delete this point?", body:"It will be removed from the list.", onOk: () => mutate(t.kind, t.id, x => { const arr = [...t.get(x)]; arr.splice(i,1); t.set(x, arr); })}); break; }
    case "era-years": { const b = S.brands.get(d.id), bb = bounds(b); openForm({title:`Era years for ${b.name}`, intro:"Vintage covers watches made before the first year. Modern covers watches made after the second year. Old is everything in between.",
        fields:[{id:"v", label:"Vintage ends (year)", type:"number", required:true, value:bb.v},{id:"m", label:"Modern starts after (year)", type:"number", required:true, value:bb.m}],
        onSubmit: async v => { if (v.v >= v.m) return "The vintage year must be earlier than the modern year."; await mutate("brand", d.id, x => { x.eraBounds = {vintageEnd:v.v, modernStart:v.m}; }); }}); break; }
    case "photo-add": pickPhotos(d.t); break;
    case "photo-del": removePhoto(d.t, d.i != null ? +d.i : null); break;
    case "photo-view": viewPhoto(d.a, d.c); break;
    case "caption": { const t = photoPath(d.t), i = +d.i, obj = (t.kind === "brand" ? S.brands : S.watches).get(t.id); const cur = obj ? t.get(obj)[i]?.caption || "" : "";
        openForm({title:"Photo caption", fields:[{id:"c", label:"Caption", value:cur, ph:"e.g. Real (left) vs fake (right): crown logo", full:true}], onSubmit: async v => { await mutate(t.kind, t.id, x => { const arr = [...t.get(x)]; arr[i] = {...arr[i], caption:v.c}; t.set(x, arr); }); }}); break; }
    case "photo-up": { const t = photoPath(d.t), i = +d.i; mutate(t.kind, t.id, x => { const arr = [...t.get(x)]; [arr[i-1], arr[i]] = [arr[i], arr[i-1]]; t.set(x, arr); }).catch(() => {}); break; }
    case "home-sub": S.homeSub = d.k; lsSet("wj-sub2", d.k); app.querySelectorAll('[data-act="home-sub"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.k === d.k)); renderBrandList(); break;
    case "gen-add": genForm(d.id); break;
    case "gen-edit": genForm(d.id, +d.i); break;
    case "gen-up": { const i = +d.i; mutate("watch", d.id, x => { const g = [...x.generations]; [g[i-1], g[i]] = [g[i], g[i-1]]; x.generations = g; }).catch(() => {}); break; }
    case "gen-del": { const w = S.watches.get(d.id), g = w?.generations?.[+d.i]; if (!g) break;
        confirmBox({title:`Delete ${g.name}?`, body:"This deletes the generation and its photos.", onOk: async () => {
          await mutate("watch", d.id, x => { x.generations = x.generations.filter(y => y.id !== g.id); });
          if (S.assets) Object.values(g.photos||{}).filter(Boolean).forEach(a => S.assets.delete(a).catch(() => {})); }}); break; }
    case "export": exportBackup(); break;
    case "import": importIn.value = ""; importIn.click(); break;
  }
});
