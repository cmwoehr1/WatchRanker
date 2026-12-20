/* Edit mode and theme toggles, masthead height. */
"use strict";

/* ---------- header controls ---------- */
const editBtn = document.getElementById("edit-toggle");
editBtn.addEventListener("click", () => { S.edit = !S.edit; editBtn.setAttribute("aria-pressed", S.edit); lsSet("wj-edit", S.edit ? "1" : "0"); render(); });
document.getElementById("theme-toggle").addEventListener("click", () => {
  const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = cur === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = next; lsSet("wj-theme", next);
});
const savedTheme = lsGet("wj-theme"); if (savedTheme === "dark" || savedTheme === "light") document.documentElement.dataset.theme = savedTheme;
const mast = document.getElementById("mast");
const setHead = () => document.documentElement.style.setProperty("--head-h", mast.offsetHeight + "px");
setHead(); if ("ResizeObserver" in window) new ResizeObserver(setHead).observe(mast);
