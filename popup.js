const DEFAULTS = {
  enabled: true,
  whitelistMode: false,
  whitelist: []
};

const statusBadge = document.getElementById("statusBadge");
const enabledToggle = document.getElementById("enabledToggle");
const whitelistModeToggle = document.getElementById("whitelistModeToggle");
const currentDomainEl = document.getElementById("currentDomain");
const whitelistBtn = document.getElementById("whitelistBtn");
const whitelistSection = document.getElementById("whitelistSection");
const whitelistItemsEl = document.getElementById("whitelistItems");

let currentHost = null;
let currentSettings = { ...DEFAULTS };

function extractHost(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isHostActive(settings, host) {
  if (!settings.enabled) return false;
  if (!settings.whitelistMode) return true;
  if (!host) return false;
  return Array.isArray(settings.whitelist) && settings.whitelist.includes(host);
}

function render() {
  const whitelist = Array.isArray(currentSettings.whitelist)
    ? currentSettings.whitelist
    : [];
  const active = isHostActive(currentSettings, currentHost);

  statusBadge.textContent = active ? "AKTIF" : "NONAKTIF";
  statusBadge.className = `badge ${active ? "active" : "inactive"}`;

  enabledToggle.checked = Boolean(currentSettings.enabled);
  whitelistModeToggle.checked = Boolean(currentSettings.whitelistMode);

  if (currentHost) {
    currentDomainEl.textContent = currentHost;
    whitelistBtn.disabled = false;
    const listed = whitelist.includes(currentHost);
    whitelistBtn.textContent = listed
      ? "Hapus dari Whitelist"
      : "Tambah ke Whitelist";
  } else {
    currentDomainEl.textContent = "Halaman internal browser";
    whitelistBtn.disabled = true;
    whitelistBtn.textContent = "Tidak tersedia untuk halaman ini";
  }

  whitelistItemsEl.textContent = "";
  if (whitelist.length > 0) {
    whitelistSection.classList.remove("hidden");
    for (const host of whitelist) {
      const li = document.createElement("li");
      li.className = "whitelist-item";

      const span = document.createElement("span");
      span.textContent = host;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "remove-btn";
      btn.title = `Hapus ${host}`;
      btn.textContent = "×";
      btn.addEventListener("click", () => {
        const next = whitelist.filter((item) => item !== host);
        saveSettings({ whitelist: next });
      });

      li.appendChild(span);
      li.appendChild(btn);
      whitelistItemsEl.appendChild(li);
    }
  } else {
    whitelistSection.classList.add("hidden");
  }
}

function saveSettings(partial) {
  currentSettings = { ...currentSettings, ...partial };
  chrome.storage.local.set(partial, () => {
    render();
  });
}

enabledToggle.addEventListener("change", () => {
  saveSettings({ enabled: enabledToggle.checked });
});

whitelistModeToggle.addEventListener("change", () => {
  saveSettings({ whitelistMode: whitelistModeToggle.checked });
});

whitelistBtn.addEventListener("click", () => {
  if (!currentHost) return;
  const whitelist = Array.isArray(currentSettings.whitelist)
    ? currentSettings.whitelist
    : [];
  const next = whitelist.includes(currentHost)
    ? whitelist.filter((item) => item !== currentHost)
    : [...whitelist, currentHost];
  saveSettings({ whitelist: next });
});

function init() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs && tabs[0];
    currentHost = extractHost(activeTab ? activeTab.url : null);

    chrome.storage.local.get(DEFAULTS, (settings) => {
      currentSettings = {
        enabled: Boolean(settings.enabled),
        whitelistMode: Boolean(settings.whitelistMode),
        whitelist: Array.isArray(settings.whitelist) ? settings.whitelist : []
      };
      render();
    });
  });
}

init();
