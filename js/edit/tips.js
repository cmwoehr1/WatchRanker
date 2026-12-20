/* Pros, cons and fake-spotting point lists. */
"use strict";

/* ---------- tips ---------- */
function tipsTarget(scope){
  const [k, id, era] = scope.split(":");
  if (k === "b") return {kind:"brand", id, noun:"point", get:d => d.fakes?.[era] || [], set:(d,a) => { d.fakes = {...(d.fakes||{}), [era]:a}; }};
  if (k === "w") return {kind:"watch", id, noun:"point", get:d => d.fakeTips || [], set:(d,a) => { d.fakeTips = a; }};
  const field = k.endsWith("pro") ? "pros" : "cons";
  return {kind: k.startsWith("b") ? "brand" : "watch", id, noun: field === "pros" ? "pro" : "con", get:d => d[field] || [], set:(d,a) => { d[field] = a; }};
}
function tipForm(scope, idx){
  const t = tipsTarget(scope), cur = (t.kind === "brand" ? S.brands : S.watches).get(t.id); if (!cur) return;
  const existing = idx != null ? t.get(cur)[idx] : "";
  const isPoint = t.noun === "point";
  openForm({title: idx != null ? `Edit ${t.noun}` : `Add a ${t.noun}`,
    intro: idx == null ? (isPoint ? "Write one thing to check, such as the font on the date wheel or the engraving on the case back." : t.noun === "pro" ? "Write one strength, such as value retention or movement quality." : "Write one weakness, such as long waiting lists or high service costs.") : "",
    fields:[{id:"text", label: isPoint ? "What to look for" : t.noun === "pro" ? "Pro" : "Con", type:"textarea", required:true, value:existing}],
    submit: idx != null ? "Save" : `Add ${t.noun}`,
    onSubmit: async v => { await mutate(t.kind, t.id, d => { const a = [...t.get(d)]; if (idx != null) a[idx] = v.text; else a.push(v.text); t.set(d, a); }); }
  });
}
