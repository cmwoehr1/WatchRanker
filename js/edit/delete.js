/* Deleting brands and watches (with their photos). */
"use strict";

/* ---------- delete flows ---------- */
function deleteBrand(id){
  const b = S.brands.get(id); if (!b) return; const ws = watchesOf(id);
  confirmBox({title:`Delete ${b.name}?`, body: ws.length ? `This deletes ${b.name}, its ${ws.length} ${ws.length===1?"watch":"watches"}, and all their notes and photos. This can't be undone.` : `This deletes ${b.name} with its notes and photos. This can't be undone.`,
    ok:"Delete brand", onOk: async () => {
      const assets = [];
      ERAS.forEach(e => (b.fakePhotos?.[e.key]||[]).forEach(p => assets.push(p.asset)));
      for (const w of ws) { assets.push(...watchAssets(w)); await write("watches/" + w.id, null); }
      await write("brands/" + id, null);
      if (S.assets) assets.filter(Boolean).forEach(a => S.assets.delete(a).catch(() => {}));
      toast(b.name + " deleted"); location.hash = "";
    }});
}
const watchAssets = w => [w.photo, ...(w.realPhotos||[]).map(p => p.asset), ...(w.generations||[]).flatMap(g => Object.values(g.photos||{}))].filter(Boolean);
function deleteWatch(id){
  const w = S.watches.get(id); if (!w) return;
  confirmBox({title:`Delete ${w.name}?`, body:"This deletes the watch with its notes, generations and photos. This can't be undone.", ok:"Delete watch", onOk: async () => {
    await write("watches/" + id, null);
    if (S.assets) watchAssets(w).forEach(a => S.assets.delete(a).catch(() => {}));
    toast(w.name + " deleted"); location.hash = "brand-" + w.brandId;
  }});
}
