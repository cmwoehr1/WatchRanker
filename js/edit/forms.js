/* Brand and watch forms, custom spec columns. */
"use strict";

/* ---------- brand / watch forms ---------- */
function brandForm(b){
  const isNew = !b;
  openForm({
    title: isNew ? "Add a brand" : "Edit " + b.name,
    fields: [
      {id:"name", label:"Brand name", required:true, value:b?.name, full:true},
      {id:"founded", label:"Year founded", type:"number", value:b?.founded, ph:"e.g. 1905"},
      {id:"country", label:"Country", value:b?.country, ph:"e.g. Switzerland"},
      {id:"city", label:"City (optional)", value:b?.city, ph:"e.g. Geneva"},
      {id:"rank", label:"Rank", type:"select", value:b?.rank || "", options:[{value:"", label:"Not ranked yet"}, ...RANKS.map(r => ({value:r.key, label:`${r.name} (${r.band})`}))]},
      {id:"popularity", label:"Popularity (1–10)", type:"number", value:b?.popularity, ph:"e.g. 7"},
      {id:"heart", label:"Standout in its rank (listed first)", type:"select", value:b?.heart ? "yes" : "no", options:[{value:"no", label:"No"}, {value:"yes", label:"Yes"}]},
      {id:"priceLow", label:"Lowest new price (USD)", type:"number", value:b?.priceLow, ph:"e.g. 5000"},
      {id:"priceHigh", label:"Highest new price (USD)", type:"number", value:b?.priceHigh, ph:"e.g. 80000"},
      {id:"description", label:"Description", type:"textarea", value:b?.description, ph:"History, what the brand is known for, anything worth remembering."}
    ],
    submit: isNew ? "Add brand" : "Save changes",
    onSubmit: async v => {
      if (v.priceLow && v.priceHigh && v.priceLow > v.priceHigh) return "The lowest price is higher than the highest price.";
      if (v.popularity != null && (v.popularity < 1 || v.popularity > 10 || !Number.isInteger(v.popularity))) return "Popularity should be a whole number from 1 to 10.";
      v.heart = v.heart === "yes"; v.stars = rankOf(v.rank)?.stars ?? null;
      if (v.priceLow == null && v.priceHigh == null && rankOf(v.rank)) { v.priceLow = rankOf(v.rank).lo; v.priceHigh = rankOf(v.rank).hi; }
      const dup = [...S.brands.values()].find(x => norm(x.name) === norm(v.name) && x.id !== b?.id);
      if (dup) return `${dup.name} is already in your journal.`;
      if (isNew) {
        const id = uniqueId(slug(v.name), S.brands);
        await write("brands/" + id, {...v, eraBounds:{vintageEnd:1980, modernStart:2005}, fakes:{vintage:[],old:[],modern:[]}, fakePhotos:{vintage:[],old:[],modern:[]}, createdAt:Date.now(), updatedAt:Date.now()});
        toast(v.name + " added"); location.hash = "brand-" + id;
      } else { await mutate("brand", b.id, d => Object.assign(d, v)); toast("Saved"); }
    }
  });
}
function watchForm(w, brandId){
  const isNew = !w, b = S.brands.get(w?.brandId || brandId);
  openForm({
    title: isNew ? `Add a ${b?.name || ""} watch` : "Edit " + w.name,
    fields: [
      {id:"name", label:"Watch name", required:true, value:w?.name, ph:"e.g. Submariner Date"},
      {id:"aka", label:"Nicknames (optional)", value:w?.aka, ph:"e.g. Hulk, Kermit"},
      {id:"year", label:"Year first made", type:"number", value:w?.year, ph:"e.g. 1953"},
      {id:"reference", label:"Reference number", value:w?.reference, ph:"e.g. 126610LN"},
      ...S.fields.map(f => ({id:"s_" + f.key, label:f.label, value:w?.specs?.[f.key]})),
      {id:"description", label:"About this watch", type:"textarea", value:w?.description, ph:"History, variations, what makes it special."}
    ],
    submit: isNew ? "Add watch" : "Save changes",
    onSubmit: async v => {
      const specs = {...(w?.specs || {})};
      for (const f of S.fields) { specs[f.key] = v["s_" + f.key]; delete v["s_" + f.key]; }
      if (isNew) {
        const id = uniqueId(slug((b?.name || "") + " " + v.name), S.watches);
        await write("watches/" + id, {...v, brandId, specs, fakeTips:[], photo:null, generations:[], createdAt:Date.now(), updatedAt:Date.now()});
        toast(v.name + " added"); location.hash = "watch-" + id;
      } else { await mutate("watch", w.id, d => { Object.assign(d, v); d.specs = specs; }); toast("Saved"); }
    }
  });
}
function fieldsManager(){
  let list = S.fields.map(f => ({...f}));
  const m = openModal("Detail columns", `<p class="intro">These details appear on every watch page and as columns in each brand's watch list. Renaming keeps the values you've entered. Removing a column hides it; the values come back if you add a column with the same name later.</p><div id="frows"></div><div class="frow" style="margin-top:16px"><input id="f-newfield" placeholder="New detail, e.g. Lug width" autocomplete="off"><button type="button" class="btn small" id="f-addfield">Add</button></div><p class="ferr" hidden></p><div class="mact"><button type="button" class="btn ghost" data-close>Cancel</button><button type="button" class="btn primary" id="f-save">Save columns</button></div>`);
  const rows = m.querySelector("#frows"), err = m.querySelector(".ferr");
  const draw = () => { rows.innerHTML = list.map((f,i) => `<div class="frow"><input id="f-lab-${i}" value="${esc(f.label)}" aria-label="Column name"><button type="button" class="linkbtn del" data-rm="${i}">Remove</button></div>`).join("") || `<p class="empty-note">No columns. Add one below.</p>`; };
  draw();
  rows.addEventListener("input", e => { const i = e.target.id.startsWith("f-lab-") ? +e.target.id.slice(6) : -1; if (i >= 0) list[i].label = e.target.value; });
  rows.addEventListener("click", e => { const i = e.target.dataset.rm; if (i != null) { list.splice(+i, 1); draw(); } });
  const add = () => { const inp = m.querySelector("#f-newfield"); const label = inp.value.trim(); if (!label) return;
    const keyBase = "f_" + slug(label).replace(/-/g,"_"); const key = list.some(f => f.key === keyBase) ? keyBase + "_" + Date.now().toString(36) : keyBase;
    list.push({key, label}); inp.value = ""; draw(); inp.focus(); };
  m.querySelector("#f-addfield").addEventListener("click", add);
  m.querySelector("#f-newfield").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); add(); } });
  m.querySelector("#f-save").addEventListener("click", async () => {
    list = list.map(f => ({key:f.key, label:f.label.trim()})).filter(f => f.label);
    if (new Set(list.map(f => norm(f.label))).size !== list.length) { err.textContent = "Two columns have the same name."; err.hidden = false; return; }
    try { await write("config/fields", {fields:list, updatedAt:Date.now()}); closeModal(); toast("Columns saved"); } catch {}
  });
}
