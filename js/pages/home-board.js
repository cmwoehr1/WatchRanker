/* Home page Board view: one box of brand tiles per rank. */
"use strict";

/* Board view: one box per rank, brand tiles inside (like a tier chart) */
const BOARD_LIMIT = 30;
function renderBoard(box, rail, groups, canDrag){
  box.innerHTML = `
    ${canDrag ? `<p class="drag-hint">Drag a tile into another box to move the brand, or tap its handle <span aria-hidden="true">⠿</span> to pick a rank.</p>` : ""}
    <div class="board">${groups.map((g,i) => {
      const open = S.boardOpen.has(g.key) || g.items.length <= BOARD_LIMIT;
      const shown = open ? g.items : g.items.slice(0, BOARD_LIMIT);
      return `<section class="group tier tier-${esc(g.key)}" id="g-${i}"${g.rank ? ` data-rank="${g.rank}"` : ""}>
        <header class="tier-h"><h2>${esc(g.title)}</h2><span class="num">${g.items.length} ${g.items.length === 1 ? "brand" : "brands"}${g.band ? " · " + esc(g.band) : ""}</span></header>
        ${g.items.length ? `<div class="tiles">${shown.map(b => `<div class="tile${canDrag ? " draggable" : ""}">
            ${canDrag ? `<button class="drag" data-drag="${esc(b.id)}" aria-label="Move ${esc(b.name)} to another rank">⠿</button>` : ""}
            <a href="#brand-${esc(b.id)}">${esc(b.name)}</a></div>`).join("")}</div>` : `<p class="drop-empty">No brands in this rank.${canDrag ? " Drop one here." : ""}</p>`}
        ${g.items.length > BOARD_LIMIT ? `<button class="linkbtn more" data-act="board-more" data-k="${esc(g.key)}">${open ? "Show fewer" : `Show all ${g.items.length}`}</button>` : ""}
      </section>`; }).join("")}</div>`;
  groups.forEach((g,i) => g.id = "g-" + i);
  rail.innerHTML = railHtml(groups, null); rail.hidden = false;
}
function renderBrandList(){
  const box = document.getElementById("brand-list"), rail = document.getElementById("rail");
  if (!box) return;
  const toks = tokens(S.homeQ);
  const list = [...S.brands.values()].filter(b => !toks.length || matchAll(norm([b.name, b.city, b.country, b.founded].join(" ")), toks));
  if (!S.brands.size) {
    box.innerHTML = statusBox("Your journal is empty", S.canEdit ? "Turn on Edit mode at the top of the page, then choose Add brand to start your list." : "Brands will appear here once they're added.");
    rail.hidden = true; return;
  }
  if (!list.length) { box.innerHTML = `<p class="empty-note">No brands match “${esc(S.homeQ)}”.</p>`; rail.hidden = true; return; }
  const groups = homeGroups(list);
  const counts = new Map(); for (const w of S.watches.values()) counts.set(w.brandId, (counts.get(w.brandId)||0) + 1);
  const canDrag = S.edit && S.homeSort === "rank";
  if (S.homeSort === "rank" && S.homeView === "board") { renderBoard(box, rail, groups, canDrag); return; }
  box.innerHTML = `
    ${canDrag ? `<p class="drag-hint">Drag a brand by its handle <span aria-hidden="true">⠿</span> into another rank to move it, or tap the handle to pick a rank.</p>` : ""}
    <div class="cols head"><span>Brand</span><span>${S.homeSort === "rank" ? "Place" : "Rank"}</span><span>Founded</span><span>From</span><span>Price range (new)</span></div>
    ${groups.map((g,i) => `
      <section class="group" id="g-${i}"${g.rank ? ` data-rank="${g.rank}"` : ""}>
        <h2 class="group-h">${esc(g.title)}<small>${g.items.length}${g.band ? " · " + esc(g.band) : ""}</small></h2>
        ${g.items.length ? "" : `<p class="drop-empty">No brands in this rank. Drop one here.</p>`}
        <ul class="brows">${g.items.map((b, bi) => {
          const c = counts.get(b.id) || 0;
          const stars = num(b.stars) ? " " + "★".repeat(b.stars) : "";
          const rankCell = S.homeSort === "rank" ? `#${bi + 1} in ${rankName(b.rank) || "unranked"}` : (rankName(b.rank) ? rankName(b.rank) + stars : "Not ranked");
          return `<li class="brow cols${canDrag ? " draggable" : ""}">
            ${canDrag ? `<button class="drag" data-drag="${esc(b.id)}" aria-label="Move ${esc(b.name)} to another rank">⠿</button>` : ""}
            <div><a class="bname" href="#brand-${esc(b.id)}">${esc(b.name)}</a><span class="bcount">${c} ${c===1?"watch":"watches"}${num(b.popularity) != null ? " · popularity " + esc(b.popularity) + "/10" : ""}</span></div>
            <span class="meta-m">
              <span class="c rk">${esc(rankCell)}</span>
              <span class="c yr num">${esc(b.founded ?? "")}</span>
              <span class="c">${esc(origin(b))}</span>
              <span class="c num">${esc(priceText(b))}</span>
            </span>
          </li>`;}).join("")}
        </ul>
      </section>`).join("")}`;
  groups.forEach((g,i) => g.id = "g-" + i);
  let universe = null;
  if (S.homeSort === "name") universe = [...LETTERS, ...(groups.some(g => g.key === "#") ? [{key:"#", label:"#", title:"#"}] : [])];
  if (S.homeSort === "rank") universe = [...RANKS.map(r => ({key:r.key, label:r.short, title:r.name})), ...(groups.some(g => g.key === "zz") ? [{key:"zz", label:"?", title:"Not ranked yet"}] : [])];
  rail.innerHTML = railHtml(groups, universe); rail.hidden = false;
}
