/* Download backup and restore. */
"use strict";

/* ---------- backup ---------- */
async function exportBackup(){
  const data = JSON.stringify({app:"watch-journal", version:1, exportedAt:new Date().toISOString(), fields:S.fields, popularity:S.popDefaults,
    brands:[...S.brands.values()], watches:[...S.watches.values()]}, null, 2);
  const name = `watch-journal-backup-${new Date().toISOString().slice(0,10)}.json`;
  if (!S.downloads) { toast("Downloads aren't available in this view. Open the journal in a browser on your computer.", true); return; }
  try { await S.downloads.save({filename:name, data}); toast("Backup saved"); }
  catch (e) { if (e?.code !== "declined") toast(e?.code === "host_unavailable" ? "This app can't save files. Open the journal in a browser to download a backup." : "Couldn't save the backup file.", true); }
}
const importIn = document.getElementById("import-in");
importIn.addEventListener("change", async () => {
  const f = importIn.files[0]; if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch { toast("That file isn't a journal backup.", true); return; }
  if (j?.app !== "watch-journal" || !Array.isArray(j.brands) || !Array.isArray(j.watches)) { toast("That file isn't a journal backup.", true); return; }
  confirmBox({title:"Restore from backup?", body:`This restores ${j.brands.length} brands and ${j.watches.length} watches from ${f.name}. Entries in the backup replace the current versions of the same entries. Nothing else is deleted.`, ok:"Restore", onOk: async () => {
    toast("Restoring…");
    if (Array.isArray(j.fields)) await write("config/fields", {fields:j.fields, updatedAt:Date.now()});
    if (j.popularity && typeof j.popularity === "object") await write("config/popularity", {scores:j.popularity, updatedAt:Date.now()});
    for (const b of j.brands) if (b?.id) await write("brands/" + slug(b.id), plain(b));
    for (const w of j.watches) if (w?.id) await write("watches/" + slug(w.id), plain(w));
    toast("Backup restored");
  }});
});
