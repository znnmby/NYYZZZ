(() => {
  if (window.__nyyzzzInstalled) return;
  window.__nyyzzzInstalled = true;

  let enabled = true;
  let lastPointerDownTime = 0;

  window.addEventListener("__nyyzzz_state__", (e) => {
    enabled = Boolean(e.detail && e.detail.enabled);
  });

  // Sinkronkan state segera jika bridge.js sudah terpasang lebih dulu
  window.dispatchEvent(new CustomEvent("__nyyzzz_request_state__"));

  const markInternalPointer = () => {
    lastPointerDownTime = performance.now();
  };

  window.addEventListener("pointerdown", markInternalPointer, true);
  window.addEventListener("mousedown", markInternalPointer, true);

  const interceptExternalBlur = (e) => {
    if (!enabled) return;
    if (document.visibilityState !== "visible") return;
    if (e.relatedTarget !== null) return;
    // Jangan blokir blur jika baru saja terjadi klik di dalam dokumen yang sama
    if (performance.now() - lastPointerDownTime < 150) return;

    e.stopImmediatePropagation();
  };

  window.addEventListener("blur", interceptExternalBlur, true);
  window.addEventListener("focusout", interceptExternalBlur, true);
  document.addEventListener("blur", interceptExternalBlur, true);
  document.addEventListener("focusout", interceptExternalBlur, true);

  const origHasFocus = Document.prototype.hasFocus;
  Document.prototype.hasFocus = function () {
    if (enabled && this.visibilityState === "visible") {
      return true;
    }
    return origHasFocus.call(this);
  };
})();
