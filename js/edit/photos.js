/* Photo upload, resize, captions and viewer. */
"use strict";

/* ---------- photos ---------- */
function photoPath(target){
  const p = target.split(":");
  if (p[0] === "bf") return {kind:"brand", id:p[1], multi:true, get:d => d.fakePhotos?.[p[2]] || [], set:(d,a) => { d.fakePhotos = {...(d.fakePhotos||{}), [p[2]]:a}; }};
  if (p[0] === "wr") return {kind:"watch", id:p[1], multi:true, get:d => d.realPhotos || [], set:(d,a) => { d.realPhotos = a; }};
  if (p[0] === "wm") return {kind:"watch", id:p[1], field:"photo"};
  return {kind:"watch", id:p[1], gen:p[2], slot:p[3]};
}
async function prepImage(file){
  try {
    const bmp = await createImageBitmap(file);
    const max = 2200, s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (s === 1 && file.size < 3.5e6 && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width*s); c.height = Math.round(bmp.height*s);
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0,0,c.width,c.height); ctx.drawImage(bmp,0,0,c.width,c.height);
    const out = await new Promise(r => c.toBlob(r, "image/jpeg", .86));
    if (out) return out;
  } catch {}
  if (/^image\/(png|jpeg|gif|webp)$/.test(file.type)) return file;
  throw {code:"unsupported_type"};
}
const fileIn = document.getElementById("file-in");
function pickPhotos(target){
  if (!S.assets) { toast("Photo uploads need edit access to this journal.", true); return; }
  S.pendingPhoto = target; fileIn.multiple = photoPath(target).multi === true; fileIn.value = ""; fileIn.click();
}
fileIn.addEventListener("change", async () => {
  const files = [...fileIn.files]; const target = S.pendingPhoto; if (!files.length || !target) return;
  const t = photoPath(target); toast(files.length > 1 ? `Uploading ${files.length} photos…` : "Uploading photo…");
  const ids = [];
  for (const f of files) {
    try { const b = await prepImage(f); const r = await S.assets.upload(b, b.type ? undefined : {type:"image/jpeg"}); ids.push(r.id); }
    catch (e) { toast(errMsg(e), true); }
  }
  if (!ids.length) return;
  let old = null;
  try {
    await mutate(t.kind, t.id, d => {
      if (t.multi) t.set(d, [...t.get(d), ...ids.map(asset => ({asset, caption:""}))]);
      else if (t.field) { old = d.photo; d.photo = ids[0]; }
      else { const g = (d.generations||[]).find(x => x.id === t.gen); if (g) { g.photos = g.photos || {}; old = g.photos[t.slot]; g.photos[t.slot] = ids[0]; } }
    });
    toast(ids.length > 1 ? `${ids.length} photos added` : "Photo added");
    if (old) S.assets.delete(old).catch(() => {});
  } catch { ids.forEach(id => S.assets.delete(id).catch(() => {})); }
});
function removePhoto(target, idx){
  const t = photoPath(target);
  confirmBox({title:"Delete this photo?", body:"The photo will be removed from your journal for good.", onOk: async () => {
    let old = null;
    await mutate(t.kind, t.id, d => {
      if (t.multi) { const a = [...t.get(d)]; old = a[idx]?.asset; a.splice(idx,1); t.set(d, a); }
      else if (t.field) { old = d.photo; d.photo = null; }
      else { const g = (d.generations||[]).find(x => x.id === t.gen); if (g?.photos) { old = g.photos[t.slot]; g.photos[t.slot] = null; } }
    });
    if (old && S.assets) S.assets.delete(old).catch(() => {});
    toast("Photo deleted");
  }});
}
function viewPhoto(asset, caption){
  openModal("", `<img src="${blob(asset)}" alt="${esc(caption || "Photo")}">${caption ? `<p>${esc(caption)}</p>` : ""}<div class="mact" style="margin-top:10px"><button type="button" class="btn" data-close>Close</button></div>`, "lightbox");
}
