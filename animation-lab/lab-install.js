"use strict";
(() => {
  const info = document.getElementById("labInstallHelp");
  const button = document.getElementById("labInstallButton");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone && info) info.hidden = true;
  let installEvent;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event;
    if (button && !standalone) button.hidden = false;
  });
  button?.addEventListener("click", async () => {
    const pending = installEvent;
    if (!pending) return;
    installEvent = undefined;
    button.hidden = true;
    try { await pending.prompt(); } catch (_) { /* Manual instructions remain available. */ }
  });
  window.addEventListener("appinstalled", () => { if (info) info.hidden = true; });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => { /* Online use remains available. */ });
  }
})();
