/* Brand page and its watch table. */
"use strict";

/* ---------- brand page ---------- */
function viewBrand(id){
  const b = S.brands.get(id); if (!b) return notFound("Brand");
  const ws = watchesOf(id);
  const fakesCount = ERAS.reduce((n,e) => n + (b.fakes?.[e.key]?.length || 0), 0);
  const fakesPhotos = ERAS.reduce((n,e) => n + (b.fakePhotos?.[e.key]?.length || 0), 0);
  return `
  <nav class="crumbs"><a href="#">All brands</a><span>›</span><span>${esc(b.name)}</span></nav>
  <header class="bhead">
    <div>
      <p class="eyebrow">${esc([origin(b), b.founded ? "Est. " + b.founded : ""].filter(Boolean).join(" · "))}</p>
      <h1>${esc(b.name)}</h1>
    </div>
    <dl class="facts">
      <div><dt>Founded</dt><dd class="num">${esc(b.founded ?? "—")}</dd></div>
      <div><dt>From</dt><dd>${esc(origin(b) || "—")}</dd></div>
      <div><dt>Rank</dt><dd>${esc(rankName(b.rank) ? rankName(b.rank) + (num(b.stars) ? " · " + "★".repeat(b.stars) : "") : "Not ranked yet")}</dd></div>
      <div><dt>Price range (new)</dt><dd class="num">${esc(priceText(b) || "—")}</dd></div>
      <div><dt>Popularity</dt><dd class="num">${num(b.popularity) != null ? esc(b.popularity) + " / 10" : "Not scored yet"}</dd></div>
      <div><dt>In your journal</dt><dd class="num">${ws.length} ${ws.length===1?"watch":"watches"}</dd></div>
    </dl>
  </header>
  <div class="prose">${b.description ? paras(b.description) : `<p class="empty-note">No description yet.</p>`}</div>
  ${S.edit ? `<div class="edit-bar"><button class="btn small" data-act="brand-edit" data-id="${esc(id)}">Edit brand details</button><button class="btn small danger" data-act="brand-del" data-id="${esc(id)}">Delete brand</button></div>` : ""}
  <a class="fakes-card" href="#fakes-${esc(id)}">
    <div>
      <p class="eyebrow">Authentication guide</p>
      <h2>How to spot a fake ${esc(b.name)}</h2>
      <p class="num">What to look for in vintage, old and modern pieces · ${fakesCount} ${fakesCount===1?"point":"points"} · ${fakesPhotos} ${fakesPhotos===1?"photo":"photos"}</p>
    </div>
    <span class="arrow" aria-hidden="true">→</span>
  </a>
  ${prosCons(b, "b", id)}
  <div class="section-h">
    <h2>Watches</h2>
    ${S.edit ? `<div class="edit-bar"><button class="btn small" data-act="fields">Manage detail columns</button><button class="btn small primary" data-act="watch-add" data-brand="${esc(id)}">+ Add watch</button></div>` : ""}
  </div>
  <div class="toolbar">
    <input id="watch-search" class="search" type="search" placeholder="Search ${esc(b.name)} watches" value="${esc(S.brandQ)}" autocomplete="off" aria-label="Search this brand's watches">
    <span class="seg-label">Sort by</span>
    <div class="seg" role="group" aria-label="Sort watches">
      ${[["name","Name"],["year","Year first made"]].map(([k,l]) => `<button data-act="brand-sort" data-k="${k}" data-id="${esc(id)}" aria-pressed="${S.brandSort===k}">${l}</button>`).join("")}
    </div>
  </div>
  <div class="index"><div id="watch-table" style="min-width:0"></div><nav class="rail" id="wrail" aria-label="Jump to section" hidden></nav></div>`;
}
function prosCons(obj, k, id){
  return `<div class="section-h"><h2>Pros and cons</h2></div>
  <div class="pc-grid">
    <div><h3 class="pc-h">Pros</h3>${tipList(obj.pros || [], `${k}pro:${id}`, "pro")}</div>
    <div><h3 class="pc-h">Cons</h3>${tipList(obj.cons || [], `${k}con:${id}`, "con")}</div>
  </div>`;
}
function renderWatchTable(bid){
  const box = document.getElementById("watch-table"); if (!box) return;
  const all = watchesOf(bid);
  if (!all.length) { box.innerHTML = `<p class="empty-note">No watches added for this brand yet.${S.canEdit && !S.edit ? " Turn on Edit mode to add one." : ""}</p>`; return; }
  const toks = tokens(S.brandQ);
  const list = all.filter(w => !toks.length || matchAll(norm([w.name, w.aka, w.reference, w.year, ...Object.values(w.specs||{})].join(" ")), toks));
  if (S.brandSort === "year") list.sort((a,b) => (num(a.year) ?? 9999) - (num(b.year) ?? 9999) || byName(a,b)); else list.sort(byName);
  const wrail = document.getElementById("wrail");
  if (!list.length) { box.innerHTML = `<p class="empty-note">No watches match “${esc(S.brandQ)}”.</p>`; if (wrail) wrail.hidden = true; return; }
  // group rows by letter or decade for the jump slider
  const groups = [], at = new Map();
  for (const w of list) {
    let key, title;
    if (S.brandSort === "year") { const y = num(w.year); key = y == null ? "zz" : String(Math.floor(y/10)*10); title = y == null ? "Year unknown" : key + "s"; }
    else { const ch = norm(w.name).charAt(0).toUpperCase(); key = /[A-Z]/.test(ch) ? ch : "#"; title = key; }
    if (!at.has(key)) { const g = {key, title, label: S.brandSort === "year" && key !== "zz" ? key + "s" : (key === "zz" ? "?" : key), items:[]}; at.set(key, g); groups.push(g); }
    at.get(key).items.push(w);
  }
  groups.forEach((g,i) => g.id = "wg-" + i);
  const cols = 3 + S.fields.length;
  const row = w => `<tr>
      <td><a href="#watch-${esc(w.id)}">${esc(w.name)}</a>${w.aka ? `<span class="aka">${esc(w.aka)}</span>` : ""}</td>
      <td class="n num">${esc(w.year ?? "")}</td>
      <td class="num">${esc(w.reference || "")}</td>
      ${S.fields.map(f => `<td>${esc(w.specs?.[f.key] || "")}</td>`).join("")}
    </tr>`;
  box.innerHTML = `<div class="twrap"><table class="wt">
    <thead><tr><th>Watch</th><th>First made</th><th>Reference</th>${S.fields.map(f => `<th>${esc(f.label)}</th>`).join("")}</tr></thead>
    <tbody>${groups.map(g => `<tr class="grow" id="${g.id}"><td colspan="${cols}"><span class="group-h">${esc(g.title)}<small>${g.items.length}</small></span></td></tr>${g.items.map(row).join("")}`).join("")}</tbody></table></div>`;
  if (wrail) {
    const universe = S.brandSort === "name" ? [...LETTERS, ...(groups.some(g => g.key === "#") ? [{key:"#", label:"#", title:"#"}] : [])] : null;
    wrail.innerHTML = railHtml(groups, universe); wrail.hidden = groups.length < 2;
  }
}
