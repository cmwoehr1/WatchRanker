/* Sign in and out on the standalone site. Anyone can read; signing in as an owner turns on Edit mode.
   On claude.ai this does nothing, because claude.ai handles who can edit. */
"use strict";

(() => {
  const btn = document.getElementById("auth-btn");
  const sb = window.WJ?.sb;
  if (!btn || !sb) return;
  sb.auth.getSession().then(({data: {session}}) => {
    btn.textContent = session ? "Sign out" : "Sign in";
    btn.dataset.signedIn = session ? "1" : "";
    btn.hidden = false;
  });
  btn.addEventListener("click", async () => {
    if (btn.dataset.signedIn) { await sb.auth.signOut(); location.reload(); return; }
    openForm({
      title: "Sign in", submit: "Sign in",
      intro: "Only the journal's owner can sign in to edit. Everyone else can read without signing in.",
      fields: [
        {id: "email", label: "Email", type: "email", required: true, full: true},
        {id: "pw", label: "Password", type: "password", required: true, full: true}
      ],
      onSubmit: async v => {
        const {error} = await sb.auth.signInWithPassword({email: v.email.trim(), password: v.pw});
        if (error) return "That email and password didn't work.";
        location.reload();
      }
    });
  });
})();
