/* Global search with suggestions. */
"use strict";

/* ---------- global search ---------- */
const gq = document.getElementById("gq"), gres = document.getElementById("gres");
let gSel = -1, gItems = [];
function globalResults(q){
  const toks = tokens(q); if (!toks.length) return [];
  const qn = norm(q), out = [];
  for (const b of S.brands.values()) {
    const h = norm(b.name);
    if (matchAll(h, toks)) out.push({score: h.startsWith(qn) ? 0 : 1, kind:"Brand", href:"#brand-" + b.id, title:b.name, sub:origin(b)});
  }
  const ws = [];
  for (const w of S.watches.values()) {
    const b = S.brands.get(w.brandId); const bn = b?.name || "";
    const h = norm([bn, w.name, w.aka, w.reference].join(" "));
    if (matchAll(h, toks)) {
      const wn = norm(w.name);
      const score = (wn.startsWith(qn) ? 0 : wn.includes(toks[0]) || norm(w.aka).includes(toks[0]) ? 1 : 2) + (h.includes(qn) ? 0 : .5);
      ws.push({score: 2 + score, kind: bn, href:"#watch-" + w.id, title:w.name, sub:w.reference ? "Ref. " + w.reference : ""});
    }
  }
  out.sort((a,b) => a.score - b.score || a.title.localeCompare(b.title));
  ws.sort((a,b) => a.score - b.score || a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title));
  return [...out.slice(0,6), ...ws.slice(0,14 - Math.min(out.length,6))];
}
function drawGlobal(){
  const q = gq.value;
  if (!q.trim()) { closeGlobal(); return; }
  gItems = globalResults(q); gSel = gItems.length ? 0 : -1;
  gres.innerHTML = gItems.length ? gItems.map((r,i) => `<li role="option" id="gr-${i}" aria-selected="${i===gSel}"><a href="${esc(r.href)}" tabindex="-1"><span class="t"><b>${esc(r.title)}</b>${r.sub ? ` <span>· ${esc(r.sub)}</span>` : ""}</span><span class="k">${esc(r.kind)}</span></a></li>`).join("")
    : `<li class="none">Nothing matches “${esc(q)}”. Try part of a brand or watch name.</li>`;
  gres.hidden = false; gq.setAttribute("aria-expanded","true");
}
function closeGlobal(){ gres.hidden = true; gq.setAttribute("aria-expanded","false"); gSel = -1; }
function markSel(){ gres.querySelectorAll("li[role=option]").forEach((li,i) => li.setAttribute("aria-selected", i===gSel)); const el = document.getElementById("gr-" + gSel); el?.scrollIntoView({block:"nearest"}); if (el) gq.setAttribute("aria-activedescendant", el.id); }
gq.addEventListener("input", drawGlobal);
gq.addEventListener("focus", () => { if (gq.value.trim()) drawGlobal(); });
gq.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" && gItems.length) { e.preventDefault(); gSel = (gSel + 1) % gItems.length; markSel(); }
  else if (e.key === "ArrowUp" && gItems.length) { e.preventDefault(); gSel = (gSel - 1 + gItems.length) % gItems.length; markSel(); }
  else if (e.key === "Enter" && gSel >= 0 && gItems[gSel]) { e.preventDefault(); go(gItems[gSel].href); }
  else if (e.key === "Escape") { closeGlobal(); }
});
gres.addEventListener("mousedown", e => { const a = e.target.closest("a"); if (a) { e.preventDefault(); go(a.getAttribute("href")); } });
document.addEventListener("click", e => { if (!e.target.closest(".gsearch")) closeGlobal(); });
function go(href){ closeGlobal(); gq.value = ""; gq.blur(); if (location.hash === href) render(true); else location.hash = href; }
