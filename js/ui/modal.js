/* Modal dialogs, forms and confirm boxes. */
"use strict";

/* ---------- modal ---------- */
let modalEl = null, lastFocus = null;
function openModal(title, body, cls){
  closeModal(); lastFocus = document.activeElement;
  const back = document.createElement("div"); back.className = "mback" + (cls ? " " + cls : "");
  back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-title">${title ? `<h2 id="m-title">${esc(title)}</h2>` : ""}${body}</div>`;
  back.addEventListener("mousedown", e => { if (e.target === back) closeModal(); });
  back.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(); });
  document.body.appendChild(back); modalEl = back;
  setTimeout(() => back.querySelector("input,textarea,button.primary,button")?.focus(), 30);
  return back;
}
function closeModal(){ if (modalEl) { modalEl.remove(); modalEl = null; lastFocus?.focus?.({preventScroll:true}); } }
document.addEventListener("keydown", e => { if (e.key === "Escape" && modalEl) closeModal(); });

function openForm({title, intro, fields, submit = "Save", onSubmit}){
  const fh = f => `<div class="fld${f.full || f.type === "textarea" ? " full" : ""}"><label for="f-${f.id}">${esc(f.label)}${f.required ? " *" : ""}</label>${f.type === "select"
      ? `<select id="f-${f.id}">${f.options.map(o => `<option value="${esc(o.value)}"${o.value === (f.value ?? "") ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`
      : f.type === "textarea"
      ? `<textarea id="f-${f.id}" placeholder="${esc(f.ph||"")}">${esc(f.value ?? "")}</textarea>`
      : `<input id="f-${f.id}" type="${f.type === "password" || f.type === "email" ? f.type : "text"}" ${f.type === "number" ? 'inputmode="numeric"' : ""} value="${esc(f.value ?? "")}" placeholder="${esc(f.ph||"")}" autocomplete="${f.type === "password" ? "current-password" : f.type === "email" ? "username" : "off"}">`}</div>`;
  const m = openModal(title, `<form novalidate>${intro ? `<p class="intro">${esc(intro)}</p>` : ""}<div class="fgrid">${fields.map(fh).join("")}</div><p class="ferr" hidden></p><div class="mact"><button type="button" class="btn ghost" data-close>Cancel</button><button type="submit" class="btn primary">${esc(submit)}</button></div></form>`);
  const form = m.querySelector("form"), err = m.querySelector(".ferr"), btn = m.querySelector("button[type=submit]");
  form.addEventListener("submit", async e => {
    e.preventDefault(); err.hidden = true; const vals = {};
    for (const f of fields) {
      const el = form.querySelector("#f-" + f.id); const v = el.value.trim(); vals[f.id] = v;
      if (f.required && !v) { err.textContent = `${f.label} is required.`; err.hidden = false; el.focus(); return; }
      if (f.type === "number" && v && num(v.replace(/[$,\s]/g,"")) == null) { err.textContent = `${f.label} should be a number.`; err.hidden = false; el.focus(); return; }
      if (f.type === "number") vals[f.id] = v ? num(v.replace(/[$,\s]/g,"")) : null;
    }
    btn.disabled = true;
    try { const r = await onSubmit(vals); if (typeof r === "string") { err.textContent = r; err.hidden = false; btn.disabled = false; return; } closeModal(); }
    catch { btn.disabled = false; }
  });
}
function confirmBox({title, body, ok = "Delete", onOk}){
  const m = openModal(title, `<p class="intro" style="font-size:1rem;color:var(--ink)">${esc(body)}</p><div class="mact"><button type="button" class="btn ghost" data-close>Cancel</button><button type="button" class="btn danger solid" id="m-ok">${esc(ok)}</button></div>`);
  const b = m.querySelector("#m-ok");
  b.addEventListener("click", async () => { b.disabled = true; try { await onOk(); closeModal(); } catch { b.disabled = false; } });
}
