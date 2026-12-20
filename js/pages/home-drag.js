/* Dragging brands between ranks in Edit mode. */
"use strict";

/* drag a brand into another rank (Ranking sort, Edit mode) */
let drag = null;
function dropTarget(x, y){ const el = document.elementFromPoint(x, y); return el?.closest?.(".group[data-rank]") || null; }
function moveBrandToRank(id, rankKey){
  const b = S.brands.get(id), r = rankOf(rankKey); if (!b || !r || b.rank === rankKey) return;
  mutate("brand", id, d => {
    const old = rankOf(d.rank);   // price follows the rank's band unless it was customised
    if (!old || ((d.priceLow ?? null) === old.lo && (d.priceHigh ?? null) === old.hi)) { d.priceLow = r.lo; d.priceHigh = r.hi; }
    d.rank = r.key; d.stars = r.stars;
  }).then(() => toast(`Moved ${b.name} to ${r.name}`)).catch(() => {});
}
function pickRank(id){
  const b = S.brands.get(id); if (!b) return;
  openForm({title:`Move ${b.name}`, fields:[{id:"rank", label:"Rank", type:"select", value:b.rank || "", options:RANKS.map(r => ({value:r.key, label:`${r.name} (${r.band})`}))}],
    submit:"Move", onSubmit: async v => { if (v.rank && v.rank !== b.rank) moveBrandToRank(id, v.rank); }});
}
app.addEventListener("pointerdown", e => {
  const h = e.target.closest("[data-drag]"); if (!h || e.button > 0) return;
  e.preventDefault();
  const row = h.closest(".brow, .tile"), rect = row.getBoundingClientRect();
  drag = {id:h.dataset.drag, row, ghost:null, x0:e.clientX, y0:e.clientY, offY:e.clientY - rect.top, left:rect.left, width:rect.width, target:null, moved:false, auto:0, lastY:e.clientY, lastX:e.clientX};
  try { h.setPointerCapture(e.pointerId); } catch {}
});
function dragAutoScroll(){
  if (!drag || !drag.moved) return;
  const y = drag.lastY, top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--head-h")) || 72) + 40, bottom = innerHeight - 50;
  const v = y < top ? -Math.min(24, (top - y) / 2 + 4) : y > bottom ? Math.min(24, (y - bottom) / 2 + 4) : 0;
  if (v) { scrollBy(0, v); dragOver(drag.lastX, drag.lastY); }
  drag.auto = requestAnimationFrame(dragAutoScroll);
}
function dragOver(x, y){
  const t = dropTarget(x, y);
  if (t !== drag.target) { drag.target?.classList.remove("drop-on"); drag.target = t; t?.classList.add("drop-on"); }
}
app.addEventListener("pointermove", e => {
  if (!drag) return;
  drag.lastX = e.clientX; drag.lastY = e.clientY;
  if (!drag.moved) {
    if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) < 6) return;
    drag.moved = true;
    const g = drag.row.cloneNode(true); g.classList.add("ghost"); g.style.width = drag.width + "px"; g.style.left = drag.left + "px";
    document.body.appendChild(g); drag.ghost = g; drag.row.classList.add("dragging");
    drag.auto = requestAnimationFrame(dragAutoScroll);
  }
  drag.ghost.style.top = (e.clientY - drag.offY) + "px";
  dragOver(e.clientX, e.clientY);
});
function endDrag(cancel){
  if (!drag) return;
  const d = drag; drag = null;
  cancelAnimationFrame(d.auto);
  d.ghost?.remove(); d.row.classList.remove("dragging"); d.target?.classList.remove("drop-on");
  if (cancel) return;
  if (!d.moved) { pickRank(d.id); return; }
  if (d.target) moveBrandToRank(d.id, d.target.dataset.rank);
}
app.addEventListener("pointerup", () => endDrag(false));
app.addEventListener("pointercancel", () => endDrag(true));
document.addEventListener("keydown", e => { if (e.key === "Escape" && drag) endDrag(true); });
app.addEventListener("keydown", e => { const h = e.target.closest?.("[data-drag]"); if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickRank(h.dataset.drag); } });
