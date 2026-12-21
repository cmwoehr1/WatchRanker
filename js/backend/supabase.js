/* Supabase backend for the standalone site.
   The app was written for claude.ai, which hands it four services through window.claude.use(name):
   db, user, assets and downloads. This file provides the same four on top of Supabase, so the rest
   of the app runs unchanged. Settings live in js/backend/config.js. */
"use strict";

(() => {
  const cfg = window.WJ_CONFIG || {};
  if (window.claude?.use) return;                                   // already on claude.ai: use its services
  if (!cfg.supabaseUrl || !cfg.supabaseKey || !window.supabase) return; // not set up: the app shows "no database"

  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
  const BUCKET = "photos", PAGE = 1000;
  const colOf = p => p.split("/")[0], idOf = p => p.slice(p.indexOf("/") + 1);

  /* Turn Supabase errors into the codes the app already knows how to explain (see errMsg). */
  const toErr = e => {
    const m = String(e?.message || "");
    const code = e?.code === "42501" || /row-level security|permission|not authorized|unauthorized/i.test(m) ? "invalid_argument"
      : e?.statusCode == 413 || /too large|maximum allowed size/i.test(m) ? "too_large"
      : /mime type|invalid_mime/i.test(m) ? "unsupported_type"
      : e?.status == 429 ? "rate_limited" : "unknown";
    return Object.assign(new Error(m), {code});
  };

  /* Local copies of what the page is listening to, kept current by our own writes and by live updates. */
  const cols = new Map();    // collection name -> {docs: Map(id -> data), loaded, listeners}
  const singles = new Map(); // "config/fields" -> {exists, data, loaded, listeners}
  const colSnap = c => { const docs = [...c.docs].map(([id, d]) => ({id, data: () => d})); return {docs, size: docs.length, metadata: {fromCache: false}}; };
  const docSnap = s => ({exists: s.exists, data: () => s.data});

  function apply(path, data){ // data === null means deleted
    const c = cols.get(colOf(path));
    if (c?.loaded){ if (data === null) c.docs.delete(idOf(path)); else c.docs.set(idOf(path), data); c.listeners.forEach(f => f(colSnap(c))); }
    const s = singles.get(path);
    if (s?.loaded){ s.exists = data !== null; s.data = data; s.listeners.forEach(f => f(docSnap(s))); }
  }

  async function fetchCollection(name){
    const out = new Map();
    for (let from = 0; ; from += PAGE){
      const {data, error} = await sb.from("docs").select("path,data").eq("collection", name).order("path").range(from, from + PAGE - 1);
      if (error) throw toErr(error);
      data.forEach(r => out.set(idOf(r.path), r.data));
      if (data.length < PAGE) return out;
    }
  }

  let live = false;
  function startLive(){
    if (live) return; live = true;
    sb.channel("docs").on("postgres_changes", {event: "*", schema: "public", table: "docs"}, ev => {
      if (ev.eventType === "DELETE") { if (ev.old?.path) apply(ev.old.path, null); }
      else if (ev.new?.path) apply(ev.new.path, ev.new.data);
    }).subscribe();
  }

  const db = {
    collection(name){
      return { onSnapshot(cb, onErr){
        let c = cols.get(name);
        if (!c){
          c = {docs: new Map(), loaded: false, listeners: new Set()}; cols.set(name, c);
          fetchCollection(name).then(m => { c.docs = m; c.loaded = true; c.listeners.forEach(f => f(colSnap(c))); }).catch(e => onErr?.(e));
        } else if (c.loaded) setTimeout(() => cb(colSnap(c)));
        c.listeners.add(cb); startLive();
        return () => c.listeners.delete(cb);
      }};
    },
    doc(path){
      return {
        onSnapshot(cb, onErr){
          let s = singles.get(path);
          if (!s){
            s = {exists: false, data: null, loaded: false, listeners: new Set()}; singles.set(path, s);
            sb.from("docs").select("data").eq("path", path).maybeSingle().then(({data, error}) => {
              if (error) { onErr?.(toErr(error)); return; }
              s.loaded = true; s.exists = !!data; s.data = data ? data.data : null; s.listeners.forEach(f => f(docSnap(s)));
            });
          } else if (s.loaded) setTimeout(() => cb(docSnap(s)));
          s.listeners.add(cb); startLive();
          return () => s.listeners.delete(cb);
        },
        async set(data){
          const {error} = await sb.from("docs").upsert({path, data, updated_at: new Date().toISOString()});
          if (error) throw toErr(error);
          apply(path, data);
        },
        async delete(){
          const {error} = await sb.from("docs").delete().eq("path", path);
          if (error) throw toErr(error);
          apply(path, null);
        }
      };
    }
  };

  const user = {
    async canEdit(){
      const {data: {session}} = await sb.auth.getSession();
      if (!session) return false;
      const {data, error} = await sb.from("owners").select("user_id").eq("user_id", session.user.id).maybeSingle();
      return !error && !!data;
    }
  };

  const assets = {
    async upload(file, opts){
      const type = file.type || opts?.type || "image/jpeg";
      const id = `${crypto.randomUUID()}.${(type.split("/")[1] || "jpg").replace("jpeg", "jpg")}`;
      const {error} = await sb.storage.from(BUCKET).upload(id, file, {contentType: type, cacheControl: "31536000"});
      if (error) throw toErr(error);
      return {id};
    },
    async delete(id){
      const {error} = await sb.storage.from(BUCKET).remove([id]);
      if (error) throw toErr(error);
    }
  };

  const downloads = {
    async save({filename, data}){
      const url = URL.createObjectURL(new Blob([data], {type: "application/json"}));
      const a = Object.assign(document.createElement("a"), {href: url, download: filename});
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  const services = {db, user, assets, downloads};
  window.claude = {use: async name => services[name] ?? null};
  window.WJ = {sb, blobUrl: id => sb.storage.from(BUCKET).getPublicUrl(id).data.publicUrl};
})();
