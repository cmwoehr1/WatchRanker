/* Text, number, price and lookup helpers. */
"use strict";

/* ---------- helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const tokens = q => norm(q).split(" ").filter(Boolean);
const matchAll = (hay, toks) => toks.every(t => hay.includes(t));
const num = v => { const n = Number(v); return v === "" || v == null || !isFinite(n) ? null : n; };
const byName = (a,b) => a.name.localeCompare(b.name, "en", {sensitivity:"base"});
const paras = t => String(t||"").trim().split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");
const inline = t => esc(t).replace(/\n/g,"<br>");
const slug = s => norm(s).replace(/ /g,"-").slice(0,60) || "item";
const blob = id => window.WJ?.blobUrl ? window.WJ.blobUrl(id) : "/_blob/" + encodeURIComponent(id);
const origin = b => [b.city, b.country].filter(Boolean).join(", ");
const money = n => n >= 1e6 ? "$" + (n/1e6).toLocaleString("en-US",{maximumFractionDigits:1}) + "M" : "$" + n.toLocaleString("en-US");
function priceText(b){
  const lo = num(b.priceLow), hi = num(b.priceHigh);
  if (lo && hi) return `${money(lo)} – ${money(hi)}`;
  if (lo) return `From ${money(lo)}`;
  if (hi) return `Up to ${money(hi)}`;
  return "";
}
function bounds(b){ return {v: num(b?.eraBounds?.vintageEnd) ?? 1980, m: num(b?.eraBounds?.modernStart) ?? 2005}; }
function eraRange(b, key){ const {v,m} = bounds(b); return key==="vintage" ? `Before ${v}` : key==="old" ? `${v} – ${m}` : `After ${m}`; }
function uniqueId(base, map){ let id = base, i = 2; while (map.has(id)) id = `${base}-${i++}`; return id; }
const watchesOf = bid => [...S.watches.values()].filter(w => w.brandId === bid);
function flag(country){
  const code = FLAGS[norm(country)];
  if (!code) return null;
  return String.fromCodePoint(...[...code].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
}

let toastT;
function toast(msg, err){
  const t = document.getElementById("toast");
  t.textContent = msg; t.className = "toast" + (err ? " err" : ""); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, err ? 5000 : 2600);
}
function errMsg(e){
  const c = e?.code;
  if (c === "invalid_argument") return "That change wasn't saved. You may not have permission to edit this journal.";
  if (c === "quota_exceeded" || c === "quota_or_state") return "The journal's storage is full. Delete some entries or photos, then try again.";
  if (c === "too_large") return "That photo is too large. Use one under 20 MB.";
  if (c === "unsupported_type") return "That file type isn't supported. Use a JPG, PNG or WebP photo.";
  if (c === "rate_limited" || c === "resource_exhausted") return "Too many changes at once. Wait a moment and try again.";
  return "Couldn't save. Check your connection and try again.";
}
