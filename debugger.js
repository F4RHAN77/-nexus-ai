/* NEXUS AI Auto Debugger — read-only client diagnostics.
   Never prints credentials, message content, tokens, or private chat rows. */
(() => {
  "use strict";
  if (window.__NEXUS_DEBUGGER__) return;
  window.__NEXUS_DEBUGGER__ = true;

  const state = { errors: [], running: false, results: [] };
  const startedAt = Date.now();
  const workerUrl = "https://nexus-ai.pagalkudi14447-6d9.workers.dev";
  const supabaseUrl = "https://hrtbmmahyxrwppynbrvr.supabase.co";

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  window.addEventListener("error", e => {
    state.errors.push({ type:"JavaScript", message:String(e.message || "Script error").slice(0,180), at:Date.now() });
    if (state.errors.length > 30) state.errors.shift();
  });
  window.addEventListener("unhandledrejection", e => {
    const reason = e.reason;
    state.errors.push({ type:"Promise", message:String(reason?.message || reason || "Unhandled rejection").slice(0,180), at:Date.now() });
    if (state.errors.length > 30) state.errors.shift();
  });

  const style = document.createElement("style");
  style.textContent = `
    #nexusDebuggerFab{position:fixed;right:16px;bottom:90px;z-index:9998;border:1px solid #7c70ff;background:linear-gradient(120deg,#7138d8,#3155d9);color:#fff;border-radius:999px;padding:11px 15px;font:700 12px system-ui;box-shadow:0 8px 28px #0008;cursor:pointer}
    #nexusDebuggerPanel{position:fixed;inset:0;z-index:9999;display:none;place-items:center;padding:14px;background:#030611dd;backdrop-filter:blur(10px);font:13px system-ui;color:#eef1ff}
    #nexusDebuggerPanel.open{display:grid}
    #nexusDebuggerPanel .nd-card{width:min(100%,560px);max-height:85dvh;overflow:auto;border:1px solid #55528d;border-radius:18px;background:linear-gradient(150deg,#151b35,#080d1c);padding:17px;box-shadow:0 25px 90px #000b}
    #nexusDebuggerPanel .nd-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
    #nexusDebuggerPanel h2{font-size:17px;margin:0;color:#fff}
    #nexusDebuggerPanel p{color:#aab5d1;line-height:1.5}
    #nexusDebuggerPanel .nd-actions{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
    #nexusDebuggerPanel button{border:1px solid #5b5d91;background:#242b4a;color:#fff;padding:9px 12px;border-radius:9px;font-weight:650;cursor:pointer}
    #nexusDebuggerPanel button.primary{background:linear-gradient(110deg,#7138d8,#3155d9);border-color:#8274ff}
    #nexusDebuggerPanel button:disabled{opacity:.5;cursor:wait}
    #nexusDebuggerPanel .nd-row{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #ffffff16}
    #nexusDebuggerPanel .nd-row small{display:block;color:#9aa7c8;margin-top:3px;overflow-wrap:anywhere}
    #nexusDebuggerPanel .nd-status{font-size:11px;font-weight:800;white-space:nowrap}
    #nexusDebuggerPanel .ok{color:#55e4b5}#nexusDebuggerPanel .warn{color:#ffc078}#nexusDebuggerPanel .bad{color:#ff8585}
    #nexusDebuggerPanel pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#080d1b;padding:10px;border-radius:9px;color:#bac7e6;font-size:11px}
    @media(max-width:520px){#nexusDebuggerFab{right:12px;bottom:82px}#nexusDebuggerPanel .nd-card{padding:14px}}
  `;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.id = "nexusDebuggerFab";
  fab.type = "button";
  fab.textContent = "⚙ Debugger";
  fab.setAttribute("aria-label","Open NEXUS AI diagnostics");
  document.body.appendChild(fab);

  const panel = document.createElement("div");
  panel.id = "nexusDebuggerPanel";
  panel.innerHTML = `<section class="nd-card" role="dialog" aria-modal="true" aria-label="NEXUS AI Auto Debugger">
    <div class="nd-head"><h2>⚡ NEXUS AI Auto Debugger</h2><button type="button" data-close>✕</button></div>
    <p>Read-only system checks. No chat text, passwords, or access tokens are collected.</p>
    <div class="nd-actions"><button class="primary" type="button" data-run>▶ Run full diagnostics</button><button type="button" data-copy>Copy report</button></div>
    <div data-summary style="color:#aab5d1;margin:8px 0">Ready to scan.</div>
    <div data-results></div>
    <h3 style="font-size:13px;margin:18px 0 8px">Runtime errors in this session</h3>
    <pre data-errors>No runtime errors captured.</pre>
    <p style="font-size:11px">Automatic repair is not enabled: diagnostics must never silently modify production data or authentication.</p>
  </section>`;
  document.body.appendChild(panel);

  const close = () => panel.classList.remove("open");
  fab.addEventListener("click", () => panel.classList.add("open"));
  panel.querySelector("[data-close]").addEventListener("click", close);
  panel.addEventListener("click", e => { if (e.target === panel) close(); });

  function result(name, status, detail) {
    return { name, status, detail: String(detail || "").slice(0,240) };
  }
  async function timeout(promise, ms=8000) {
    let timer;
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Timed out")), ms);
      })]);
    } finally { clearTimeout(timer); }
  }
  async function runChecks() {
    if (state.running) return;
    state.running = true;
    const runButton = panel.querySelector("[data-run]");
    runButton.disabled = true;
    runButton.textContent = "Scanning…";
    panel.querySelector("[data-summary]").textContent = "Running browser, authentication, database and backend checks…";
    const rows = [];
    const add = r => rows.push(r);

    add(result("App shell", document.getElementById("nexusApp") ? "ok":"bad",
      document.getElementById("nexusApp") ? "Main app container exists":"Missing #nexusApp"));
    add(result("Supabase JS library", window.supabase?.createClient ? "ok":"bad",
      window.supabase?.createClient ? "Supabase client library loaded":"Supabase CDN unavailable"));
    add(result("PDF.js library", window.pdfjsLib ? "ok":"warn",
      window.pdfjsLib ? "PDF parser loaded":"PDF parser unavailable"));
    add(result("Presentation library", window.pptxgen ? "ok":"warn",
      window.pptxgen ? "PPTX generator loaded":"PPTX generator not detected"));

    try {
      const response = await timeout(fetch(workerUrl + "/", {
        method:"OPTIONS", headers:{ "Access-Control-Request-Method":"POST", "Origin":location.origin }
      }));
      add(result("Cloudflare Worker", response.ok ? "ok":"warn",
        "Preflight HTTP " + response.status + (response.headers.get("access-control-allow-origin") ? " · CORS header present":" · check CORS headers")));
    } catch (e) {
      add(result("Cloudflare Worker","bad",e.message || "Network request failed"));
    }

    let user = null;
    try {
      const client = typeof getNexusSupabaseClient === "function" ? getNexusSupabaseClient() : null;
      if (!client) throw new Error("Supabase client unavailable");
      const { data, error } = await timeout(client.auth.getSession());
      if (error) throw error;
      user = data?.session?.user || null;
      add(result("Supabase Auth",user ? "ok":"warn",user ? "Signed in · user session present":"No active session (sign in to test protected services)"));
      if (user) {
        const { error: dbError } = await timeout(client.from("chats").select("id").eq("user_id",user.id).limit(1));
        add(result("Chats database / RLS",dbError ? "bad":"ok",dbError ? dbError.message : "Authenticated read query succeeded"));
      } else {
        add(result("Chats database / RLS","warn","Skipped because no signed-in session"));
      }
    } catch (e) {
      add(result("Supabase Auth / database","bad",e.message || "Supabase check failed"));
    }

    const resources = performance.getEntriesByType("resource");
    const failedResources = resources.filter(x => /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com/.test(x.name) && (x.transferSize === 0 && x.duration > 0));
    add(result("External resources",failedResources.length ? "warn":"ok",
      failedResources.length ? failedResources.length + " resource(s) may have failed or loaded from cache":"No obvious CDN resource failures detected"));

    add(result("Browser runtime errors",state.errors.length ? "warn":"ok",
      state.errors.length + " captured error(s) since page load"));
    state.results = rows;
    render();
    runButton.disabled = false;
    runButton.textContent = "↻ Run again";
    state.running = false;
  }

  function render() {
    const counts = {ok:0,warn:0,bad:0};
    panel.querySelector("[data-results]").innerHTML = state.results.map(r => {
      counts[r.status] = (counts[r.status] || 0) + 1;
      const label = r.status === "ok" ? "PASS" : r.status === "warn" ? "CHECK" : "FAIL";
      return `<div class="nd-row"><div><strong>${esc(r.name)}</strong><small>${esc(r.detail)}</small></div><span class="nd-status ${esc(r.status)}">${label}</span></div>`;
    }).join("");
    panel.querySelector("[data-summary]").textContent =
      state.results.length + " checks · " + counts.ok + " passed · " + counts.warn + " warnings · " + counts.bad + " failed";
    panel.querySelector("[data-errors]").textContent = state.errors.length
      ? state.errors.map((e,i) => (i+1)+". ["+e.type+"] "+e.message).join("\n")
      : "No runtime errors captured.";
  }
  function reportText() {
    return [
      "NEXUS AI DEBUG REPORT",
      "Generated: " + new Date().toISOString(),
      "Page: " + location.origin + location.pathname,
      "",
      ...state.results.map(r => "["+r.status.toUpperCase()+"] "+r.name+": "+r.detail),
      "",
      "Runtime errors:",
      ...(state.errors.length ? state.errors.map(e => "["+e.type+"] "+e.message) : ["None captured"])
    ].join("\n");
  }
  panel.querySelector("[data-run]").addEventListener("click",runChecks);
  panel.querySelector("[data-copy]").addEventListener("click",async () => {
    const button = panel.querySelector("[data-copy]");
    try {
      await navigator.clipboard.writeText(reportText());
      button.textContent = "Copied ✓";
    } catch {
      button.textContent = "Copy unavailable";
    }
    setTimeout(() => button.textContent = "Copy report",1800);
  });
  // Wait for the app scripts and auth client to initialize; never block app startup.
  window.addEventListener("load", () => {
    setTimeout(() => {
      panel.querySelector("[data-summary]").textContent = "Debugger ready · select Run full diagnostics.";
    }, 1200);
  }, { once:true });
})();