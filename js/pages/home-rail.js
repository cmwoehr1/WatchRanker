/* Scrubbing the jump rail. */
"use strict";

/* rail scrubbing */
let scrubbing = false, bubbleT;
function railJump(btn){
  const g = document.getElementById(btn.dataset.g); if (!g) return;
  g.scrollIntoView({block:"start"});
  const bub = document.getElementById("bubble"), r = btn.getBoundingClientRect();
  bub.textContent = btn.dataset.t; bub.style.left = (r.left - 14) + "px"; bub.style.top = (r.top + r.height/2) + "px"; bub.hidden = false;
  clearTimeout(bubbleT); bubbleT = setTimeout(() => { if (!scrubbing) bub.hidden = true; }, 700);
}
function railAt(rail, y){
  const its = [...rail.querySelectorAll(".rail-i")]; if (!its.length) return null;
  for (const it of its) { const r = it.getBoundingClientRect(); if (y >= r.top && y < r.bottom) return it; }
  return y < its[0].getBoundingClientRect().top ? its[0] : its[its.length - 1];
}
let lastScrub = null, curRail = null;
app.addEventListener("pointerdown", e => {
  const rail = e.target.closest(".rail"); if (!rail) return;
  e.preventDefault(); scrubbing = true; lastScrub = null; curRail = rail;
  try { rail.setPointerCapture(e.pointerId); } catch {}
  const it = railAt(rail, e.clientY); if (it) { lastScrub = it; railJump(it); }
});
app.addEventListener("pointermove", e => {
  if (!scrubbing) return; const rail = curRail; if (!rail || !rail.isConnected) return;
  const it = railAt(rail, e.clientY); if (it && it !== lastScrub) { lastScrub = it; railJump(it); }
});
const endScrub = () => { if (!scrubbing) return; scrubbing = false; clearTimeout(bubbleT); bubbleT = setTimeout(() => document.getElementById("bubble").hidden = true, 500); };
app.addEventListener("pointerup", endScrub); app.addEventListener("pointercancel", endScrub);
app.addEventListener("keydown", e => { if (e.target.classList?.contains("rail-i") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); railJump(e.target); } });
