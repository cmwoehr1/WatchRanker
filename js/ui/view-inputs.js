/* Search boxes inside pages. */
"use strict";

/* ---------- inputs on views ---------- */
app.addEventListener("input", e => {
  if (e.target.id === "brand-search") { S.homeQ = e.target.value; renderBrandList(); }
  if (e.target.id === "watch-search") { S.brandQ = e.target.value; const r = route(); renderWatchTable(r.id); }
});
