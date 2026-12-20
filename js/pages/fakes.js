/* Fake-spotting page (Vintage / Old / Modern). */
"use strict";

/* ---------- fakes page ---------- */
function viewFakes(id){
  const b = S.brands.get(id); if (!b) return notFound("Brand");
  const era = S.fakesEra[id] || "vintage";
  const tips = b.fakes?.[era] || [], photos = b.fakePhotos?.[era] || [];
  const eraName = ERAS.find(e => e.key === era).name;
  return `
  <nav class="crumbs"><a href="#">All brands</a><span>›</span><a href="#brand-${esc(id)}">${esc(b.name)}</a><span>›</span><span>Spotting fakes</span></nav>
  <p class="eyebrow">Authentication guide</p>
  <h1>Spotting a fake ${esc(b.name)}</h1>
  <p class="prose" style="color:var(--muted)">General things to check on any ${esc(b.name)}, split by era. For details on one model, open that watch's page.</p>
  <div class="tabs" role="group" aria-label="Choose an era">
    ${ERAS.map(e => { const n = b.fakes?.[e.key]?.length || 0; return `<button class="tab" data-act="era" data-id="${esc(id)}" data-k="${e.key}" aria-pressed="${era===e.key}"><b>${e.name}</b><span class="num">${eraRange(b, e.key)} · ${n} ${n===1?"point":"points"}</span></button>`; }).join("")}
  </div>
  ${S.edit ? `<div class="edit-bar" style="margin-bottom:18px"><button class="btn small" data-act="era-years" data-id="${esc(id)}">Change era years for ${esc(b.name)}</button></div>` : ""}
  <div class="section-h" style="margin-top:8px"><h2>What to check · ${eraName}</h2></div>
  ${tipList(tips, `b:${id}:${era}`)}
  <div class="section-h"><h2>Photos · ${eraName}</h2>${S.edit && S.assets ? `<button class="btn small" data-act="photo-add" data-t="bf:${esc(id)}:${era}">+ Add photos</button>` : ""}</div>
  ${gallery(photos, `bf:${id}:${era}`, b.name + " reference photo", `No ${eraName.toLowerCase()} photos yet.`, "Add close-ups of real and fake details to compare.")}
  <a class="backlink" href="#brand-${esc(id)}">← Back to ${esc(b.name)} watches</a>`;
}
function tipList(items, scope, style){
  let h = "";
  if (items.length) h = `<ol class="tips${style ? " pc " + style : ""}">${items.map((t,i) => `<li><div>${inline(t)}</div>${S.edit ? `<span class="acts">
      ${i>0 ? `<button class="linkbtn" data-act="tip-up" data-s="${esc(scope)}" data-i="${i}" aria-label="Move up">↑</button>` : ""}
      <button class="linkbtn" data-act="tip-edit" data-s="${esc(scope)}" data-i="${i}">Edit</button>
      <button class="linkbtn del" data-act="tip-del" data-s="${esc(scope)}" data-i="${i}">Delete</button></span>` : ""}</li>`).join("")}</ol>`;
  else h = `<p class="empty-note">Nothing noted yet.${S.canEdit && !S.edit ? " Turn on Edit mode to add some." : ""}</p>`;
  if (S.edit) h += `<div class="add-row"><button class="btn small" data-act="tip-add" data-s="${esc(scope)}">+ Add ${style === "pro" ? "a pro" : style === "con" ? "a con" : "a point"}</button></div>`;
  return h;
}

function gallery(photos, target, altBase, emptyText, editHint){
  if (!photos.length) return `<p class="empty-note">${esc(emptyText)}${S.edit ? (S.assets ? " " + esc(editHint) : " Photo uploads need edit access to this journal.") : ""}</p>`;
  return `<div class="photos">${photos.map((p,i) => `
    <figure class="photo">
      <button class="frame" data-act="photo-view" data-a="${esc(p.asset)}" data-c="${esc(p.caption||"")}" aria-label="Enlarge photo"><img src="${blob(p.asset)}" alt="${esc(p.caption || altBase)}" loading="lazy"></button>
      ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}
      ${S.edit ? `<div class="acts">${i>0 ? `<button class="linkbtn" data-act="photo-up" data-t="${esc(target)}" data-i="${i}" aria-label="Move earlier">←</button>` : ""}<button class="linkbtn" data-act="caption" data-t="${esc(target)}" data-i="${i}">Caption</button><button class="linkbtn del" data-act="photo-del" data-t="${esc(target)}" data-i="${i}">Delete</button></div>` : ""}
    </figure>`).join("")}</div>`;
}
