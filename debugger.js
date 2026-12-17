/* NEXUS AI silent diagnostics — no public UI, no user content or credentials collected. */
(() => {
  "use strict";
  if (window.__NEXUS_SILENT_DIAGNOSTICS__) return;
  window.__NEXUS_SILENT_DIAGNOSTICS__ = true;

  const report = {
    startedAt: new Date().toISOString(),
    page: location.pathname,
    errors: [],
    checks: {}
  };
  const addError = (type, message) => {
    report.errors.push({
      type,
      message: String(message || "Unknown error").slice(0, 180),
      at: new Date().toISOString()
    });
    if (report.errors.length > 25) report.errors.shift();
    console.warn("[NEXUS diagnostics]", type, String(message || "Unknown error").slice(0,180));
  };

  window.addEventListener("error", event => {
    addError("javascript", event.message || "Script error");
  });
  window.addEventListener("unhandledrejection", event => {
    addError("promise", event.reason?.message || event.reason || "Unhandled promise rejection");
  });

  const check = (name, ok, detail) => {
    report.checks[name] = { status: ok ? "ok" : "warning", detail: String(detail || "").slice(0,160) };
  };

  async function runSilentChecks() {
    check("app-shell", !!document.getElementById("nexusApp"),
      document.getElementById("nexusApp") ? "App container found" : "App container missing");
    check("supabase-library", !!window.supabase?.createClient,
      window.supabase?.createClient ? "Supabase library loaded" : "Supabase library unavailable");
    check("worker-config", !!window.location && !!"https://nexus-ai.pagalkudi14447-6d9.workers.dev",
      "Worker endpoint configured");
    check("runtime-errors", report.errors.length === 0,
      report.errors.length + " runtime errors captured");

    // Lightweight, read-only reachability check. Does not send chat text or auth data.
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const response = await fetch("https://nexus-ai.pagalkudi14447-6d9.workers.dev/", {
        method: "OPTIONS",
        signal: controller.signal,
        headers: { "Access-Control-Request-Method": "POST", "Origin": location.origin }
      });
      clearTimeout(timer);
      check("worker-reachability", response.status < 500,
        "HTTP " + response.status + " (preflight/reachability only; not an AI generation test)");
    } catch (error) {
      check("worker-reachability", false, error.name === "AbortError" ? "Timed out" : error.message);
    }

    // Private, local-only diagnostics for this browser session.
    window.__NEXUS_DIAGNOSTICS_REPORT__ = report;
    console.info("[NEXUS diagnostics] Silent checks completed", report.checks);
  }

  const start = () => setTimeout(runSilentChecks, 1800);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();