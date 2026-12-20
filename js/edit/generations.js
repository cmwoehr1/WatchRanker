/* Generation form. */
"use strict";

/* ---------- generations ---------- */
function genForm(wid, idx){
  const w = S.watches.get(wid); if (!w) return; const g = idx != null ? w.generations[idx] : null;
  openForm({title: g ? "Edit generation" : "Add a generation", intro: g ? "" : "Use this when the model changed noticeably, for example a new reference, case size or bezel.",
    fields:[{id:"name", label:"Generation name", required:true, value:g?.name, ph:"e.g. Ref. 5513"},{id:"years", label:"Years made", value:g?.years, ph:"e.g. 1962 – 1989"},{id:"notes", label:"Notes", type:"textarea", value:g?.notes, ph:"What changed, and what to check on fakes of this version."}],
    submit: g ? "Save" : "Add generation",
    onSubmit: async v => { await mutate("watch", wid, d => { const gs = [...(d.generations||[])];
      if (g) gs[idx] = {...gs[idx], ...v}; else gs.push({id:"g" + Date.now().toString(36), ...v, photos:{front:null, back:null, strap:null}});
      d.generations = gs; }); }
  });
}
