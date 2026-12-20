/* Home page: brand list, sorting and grouping, jump rail markup. */
"use strict";

/* ---------- home ---------- */
function viewHome(){
  const n = S.brands.size, wn = S.watches.size;
  return `
  <div class="hero">
    <div>
      <p class="eyebrow">Personal reference</p>
      <h1>Watch brands</h1>
      <p class="lede num">${n} ${n===1?"brand":"brands"} · ${wn} ${wn===1?"watch":"watches"} in your journal</p>
    </div>
    ${S.edit ? `<button class="btn primary" data-act="brand-add">+ Add brand</button>` : ""}
  </div>
  <div class="toolbar">
    <input id="brand-search" class="search" type="search" placeholder="Search brands, cities or countries" value="${esc(S.homeQ)}" autocomplete="off" aria-label="Search brands">
    <span class="seg-label">Sort by</span>
    <div class="seg" role="group" aria-label="Sort brands">
      ${[["name","Name"],["year","Year founded"],["country","Country"],["rank","Ranking"],["pop","Popularity"]].map(([k,l]) => `<button data-act="home-sort" data-k="${k}" aria-pressed="${S.homeSort===k}">${l}</button>`).join("")}
    </div>
    ${S.homeSort === "rank" ? `<span class="subsort"><span class="seg-label sub">View</span>
    <span class="seg" role="group" aria-label="Ranking view">
      ${[["list","List"],["board","Board"]].map(([k,l]) => `<button data-act="home-view" data-k="${k}" aria-pressed="${S.homeView===k}">${l}</button>`).join("")}
    </span></span>` : ""}
    ${S.homeSort === "rank" ? `<span class="subsort"><span class="seg-label sub">Within each rank</span>
    <span class="seg" role="group" aria-label="Sort within each rank">
      ${[["rank","Rank order"],["pop","Popularity"],["name","Name"],["year","Year founded"],["country","Country"]].map(([k,l]) => `<button data-act="home-sub" data-k="${k}" aria-pressed="${S.homeSub===k}">${l}</button>`).join("")}
    </span></span>` : ""}
  </div>
  <div class="index">
    <div id="brand-list"></div>
    <nav class="rail" id="rail" aria-label="Jump to section"></nav>
  </div>`;
}
/* rank order: standouts (hearts) first, then more stars, then A to Z */
/* popularity: 1–10 score, highest first, unscored last, then A to Z */
const popCmp = (a,b) => (num(b.popularity) ?? 0) - (num(a.popularity) ?? 0) || byName(a,b);
const rankCmp = (a,b) => (b.heart ? 1 : 0) - (a.heart ? 1 : 0) || (num(b.stars) ?? -1) - (num(a.stars) ?? -1) || byName(a,b);
function brandCmp(mode){
  if (mode === "rank") return rankCmp;
  if (mode === "pop") return popCmp;
  if (mode === "year") return (a,b) => (num(a.founded) ?? 9999) - (num(b.founded) ?? 9999) || byName(a,b);
  if (mode === "country") return (a,b) => (a.country||"~").localeCompare(b.country||"~") || byName(a,b);
  return byName;
}
/* rail: groups carry .id and .key; a "universe" lists every stop the rail shows, in order */
function railHtml(groups, universe){
  const stops = universe || groups.map(g => ({key:g.key, label:g.label, title:g.title, isFlag:g.isFlag}));
  return stops.map((s, si) => {
    let g = groups.find(x => x.key === s.key); const exact = !!g;
    if (!g) { for (let j = si + 1; j < stops.length && !g; j++) g = groups.find(x => x.key === stops[j].key); g = g || groups[groups.length - 1]; }
    return `<button class="rail-i${s.isFlag ? " flag" : ""}${exact ? "" : " off"}" data-g="${g.id}" data-t="${esc(s.title)}" title="${esc(s.title)}" ${exact ? "" : 'tabindex="-1"'} aria-label="Jump to ${esc(s.title)}">${esc(s.label)}</button>`;
  }).join("");
}
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(L => ({key:L, label:L, title:L}));
function homeGroups(list){
  const sort = S.homeSort, groups = [], at = new Map();
  const put = (key, title, label, item, isFlag) => {
    if (!at.has(key)) { const g = {key, title, label, items:[], isFlag}; at.set(key, g); groups.push(g); }
    if (item) at.get(key).items.push(item);
  };
  if (sort === "pop") {
    list.sort(popCmp);
    for (const b of list) {
      const p = num(b.popularity);
      if (p == null) put("zz", "Not scored yet", "?", b);
      else put("p" + String(p).padStart(2, "0"), `Popularity ${p} / 10`, String(p), b);
    }
  } else if (sort === "rank") {
    list.sort(brandCmp(S.homeSub));
    RANKS.forEach(r => {
      if (S.edit) put(r.key, r.name, r.short, null);   // empty ranks stay visible as drop targets while editing
      for (const b of list) if (b.rank === r.key) put(r.key, r.name, r.short, b);
    });
    for (const b of list) if (!rankName(b.rank)) put("zz", "Not ranked yet", "?", b);
    groups.forEach(g => { const r = rankOf(g.key); if (r) { g.band = r.band; g.rank = r.key; } });
  } else if (sort === "year") {
    list.sort((a,b) => (num(a.founded) ?? 9999) - (num(b.founded) ?? 9999) || byName(a,b));
    for (const b of list) {
      const y = num(b.founded);
      if (y == null) put("zz", "Year unknown", "?", b);
      else if (y < 1800) put("c" + Math.floor(y/100), Math.floor(y/100) + "00s", Math.floor(y/100) + "00s", b);
      else { const d = Math.floor(y/10)*10; put("d" + d, d + "s", d + "s", b); }
    }
  } else if (sort === "country") {
    list.sort((a,b) => (a.country||"~").localeCompare(b.country||"~") || byName(a,b));
    for (const b of list) {
      const c = (b.country||"").trim();
      put(c ? "k" + norm(c) : "zz", c || "Country unknown", flag(c) || (c ? c.slice(0,2).toUpperCase() : "?"), b, !!flag(c));
    }
  } else {
    list.sort(byName);
    for (const b of list) {
      const ch = norm(b.name).charAt(0).toUpperCase();
      const k = /[A-Z]/.test(ch) ? ch : "#";
      put(k, k, k, b);
    }
  }
  return groups;
}
