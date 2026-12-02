(() => {
  const DEFAULTS = {
    enabled: true,
    whitelistMode: false,
    whitelist: []
  };

  const hostname = location.hostname.toLowerCase();

  function computeActive(settings, host) {
    if (!settings.enabled) return false;
    if (!settings.whitelistMode) return true;
    return Array.isArray(settings.whitelist) && settings.whitelist.includes(host);
  }

  function syncState() {
    chrome.storage.local.get(DEFAULTS, (settings) => {
      if (chrome.runtime.lastError) return;
      const active = computeActive(settings, hostname);
      window.dispatchEvent(
        new CustomEvent("__nyyzzz_state__", {
          detail: { enabled: active }
        })
      );
    });
  }

  syncState();
  window.addEventListener("__nyyzzz_request_state__", syncState);

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local") {
      syncState();
    }
  });
})();
