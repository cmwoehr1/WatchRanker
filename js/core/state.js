/* App state (S) and localStorage helpers. */
"use strict";

/* ---------- state ---------- */
const S = {
  db:null, assets:null, downloads:null,
  brands:new Map(), watches:new Map(), fields:DEFAULT_FIELDS,
  got:{brands:false, watches:false}, status:"connecting",
  canEdit:false, edit:false,
  homeSort:"name", homeQ:"", brandQ:"", brandSort:"name", fakesEra:{},
  pendingPhoto:null
};
const app = document.getElementById("app");
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k,v) => { try { localStorage.setItem(k,v); } catch {} };
S.homeSort = lsGet("wj-sort") || "name";
S.homeSub = lsGet("wj-sub2") || "rank";
S.homeView = lsGet("wj-view") || "list";
S.boardOpen = new Set();
