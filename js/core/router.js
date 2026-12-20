/* Hash routing and the top-level render(). */
"use strict";

/* ---------- routing ---------- */
function route(){
  const h = decodeURIComponent(location.hash.slice(1));
  for (const v of ["brand","fakes","watch"]) if (h.startsWith(v + "-")) return {v, id:h.slice(v.length + 1)};
  return {v:"home"};
}
let lastRouteKey = "";
window.addEventListener("hashchange", () => { closeGlobal(); render(true); });

/* ---------- render ---------- */
function render(navigated){
  const r = route(), key = r.v + ":" + (r.id || "");
  const changed = navigated || key !== lastRouteKey;
  if (changed && key !== lastRouteKey) { S.brandQ = ""; }
  lastRouteKey = key;
  const a = document.activeElement;
  const fid = a && a.id && app.contains(a) ? a.id : null;
  const sel = fid && "selectionStart" in a ? a.selectionStart : null;
  document.body.classList.toggle("editing", S.edit);
  document.getElementById("import-btn").hidden = !S.edit;

  let html;
  if (S.status === "nodb") html = statusBox("Sign in to open your journal", "This journal saves to your claude.ai account. Open it while signed in to claude.ai to see and edit your brands and watches.");
  else if (!(S.got.brands && S.got.watches)) html = S.status === "slow"
      ? statusBox("Can't reach your journal yet", "Check your internet connection. The page keeps trying and will fill in as soon as it connects.")
      : statusBox("Opening your journal…", "Your brands and watches will appear here in a moment.");
  else if (r.v === "brand") html = viewBrand(r.id);
  else if (r.v === "fakes") html = viewFakes(r.id);
  else if (r.v === "watch") html = viewWatch(r.id);
  else html = viewHome();
  app.innerHTML = html;
  if (r.v === "home" && S.got.brands) renderBrandList();
  if (r.v === "brand" && S.brands.has(r.id)) renderWatchTable(r.id);
  if (changed) window.scrollTo(0,0);
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus({preventScroll:true}); try { if (sel != null) el.setSelectionRange(sel, sel); } catch {} } }
  document.title = titleFor(r);
}
function titleFor(r){
  const b = S.brands.get(r.id), w = S.watches.get(r.id);
  if (r.v === "brand" && b) return b.name + " · Watch Research Journal";
  if (r.v === "fakes" && b) return "Spotting fake " + b.name + " · Watch Research Journal";
  if (r.v === "watch" && w) return w.name + " · Watch Research Journal";
  return "Watch Research Journal";
}
const statusBox = (t, m) => `<div class="status"><strong>${esc(t)}</strong>${esc(m)}</div>`;
const notFound = what => `<nav class="crumbs"><a href="#">All brands</a></nav>${statusBox(what + " not found", "It may have been deleted. Go back to all brands to keep browsing.")}`;
