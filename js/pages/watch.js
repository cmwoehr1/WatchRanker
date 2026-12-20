/* Watch page and generation cards. */
"use strict";

/* ---------- watch page ---------- */
function viewWatch(id){
  const w = S.watches.get(id); if (!w) return notFound("Watch");
  const b = S.brands.get(w.brandId) || {name:"Unknown brand"};
  const gens = w.generations || [];
  const showPhoto = w.photo || (S.edit && S.assets);
  const specRows = [["First made", w.year], ["Reference", w.reference], ...S.fields.map(f => [f.label, w.specs?.[f.key]])];
  return `
  <nav class="crumbs"><a href="#">All brands</a><span>›</span><a href="#brand-${esc(w.brandId)}">${esc(b.name)}</a><span>›</span><span>${esc(w.name)}</span></nav>
  <div class="whead${showPhoto ? "" : " nophoto"}">
    <div>
      <p class="eyebrow">${esc(b.name)}${w.year ? " · First made " + esc(w.year) : ""}</p>
      <h1>${esc(w.name)}</h1>
      ${w.aka ? `<p style="margin:-8px 0 18px;color:var(--muted)">Also called ${esc(w.aka)}</p>` : ""}
      <dl class="specs">${specRows.map(([l,v]) => `<dt>${esc(l)}</dt><dd class="${v ? "num" : "blank"}">${v ? esc(v) : "—"}</dd>`).join("")}</dl>
      ${S.edit ? `<div class="edit-bar" style="margin-top:16px"><button class="btn small" data-act="watch-edit" data-id="${esc(id)}">Edit watch details</button><button class="btn small danger" data-act="watch-del" data-id="${esc(id)}">Delete watch</button></div>` : ""}
    </div>
    ${showPhoto ? `<div class="mainphoto">${photoSlot(w.photo, `wm:${id}`, w.name)}</div>` : ""}
  </div>
  <div class="section-h"><h2>About this watch</h2></div>
  <div class="prose" style="margin-top:0">${w.description ? paras(w.description) : `<p class="empty-note">No notes yet.</p>`}</div>
  ${prosCons(w, "w", id)}
  <div class="section-h"><h2>How to spot a fake ${esc(w.name)}</h2></div>
  ${tipList(w.fakeTips || [], `w:${id}`)}
  <div class="section-h"><h2>Photos of a genuine watch</h2>${S.edit && S.assets ? `<button class="btn small" data-act="photo-add" data-t="wr:${esc(id)}">+ Add photos</button>` : ""}</div>
  ${gallery(w.realPhotos || [], `wr:${id}`, w.name + " genuine example", "No photos of a genuine example yet.", "Add photos of a confirmed genuine watch to compare against.")}
  ${gens.length || S.edit ? `
  <div class="section-h"><h2>Generations</h2>${S.edit ? `<button class="btn small" data-act="gen-add" data-id="${esc(id)}">+ Add generation</button>` : ""}</div>
  ${gens.length ? "" : `<p class="empty-note">Add a generation when this model changed noticeably over the years. Each one gets photo spots for the front of the case, the case back and the strap or bracelet.</p>`}
  <div class="gens">${gens.map((g,gi) => `
    <article class="gen">
      <header><h3>${esc(g.name)}</h3><span class="yrs num">${esc(g.years || "")}</span></header>
      ${g.notes ? `<p class="notes">${inline(g.notes)}</p>` : ""}
      <div class="photos">${SLOTS.map(s => `<div><div class="slot-label">${s.label}</div>${photoSlot(g.photos?.[s.key], `wg:${id}:${g.id}:${s.key}`, `${g.name} ${s.label.toLowerCase()}`)}</div>`).join("")}</div>
      ${S.edit ? `<div class="edit-bar" style="margin-top:14px">${gi>0 ? `<button class="linkbtn" data-act="gen-up" data-id="${esc(id)}" data-i="${gi}">Move up</button>` : ""}<button class="linkbtn" data-act="gen-edit" data-id="${esc(id)}" data-i="${gi}">Edit generation</button><button class="linkbtn del" data-act="gen-del" data-id="${esc(id)}" data-i="${gi}">Delete generation</button></div>` : ""}
    </article>`).join("")}</div>` : ""}
  <a class="backlink" href="#fakes-${esc(w.brandId)}">See general ${esc(b.name)} fake tells →</a>`;
}
function photoSlot(asset, target, alt){
  if (asset) return `<figure class="photo">
      <button class="frame" data-act="photo-view" data-a="${esc(asset)}" data-c="${esc(alt)}" aria-label="Enlarge photo"><img src="${blob(asset)}" alt="${esc(alt)}" loading="lazy"></button>
      ${S.edit && S.assets ? `<div class="acts"><button class="linkbtn" data-act="photo-add" data-t="${esc(target)}">Replace</button><button class="linkbtn del" data-act="photo-del" data-t="${esc(target)}">Remove</button></div>` : ""}
    </figure>`;
  if (S.edit && S.assets) return `<button class="slot-empty" data-act="photo-add" data-t="${esc(target)}"><span style="font-size:1.4rem">+</span>Add photo</button>`;
  return `<div class="slot-empty">No photo yet</div>`;
}
