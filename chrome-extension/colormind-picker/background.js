const COLOR_MIND_ORIGIN = "http://localhost:3000";
const PICKER_STATE_KEY = "cmPickerState";
const LAST_PICKED_KEY = "cmPickerLastPicked";

async function colorMindFetch(path, options = {}) {
  const response = await fetch(`${COLOR_MIND_ORIGIN}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  return response.json();
}

function normalizeHost(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return String(value || "").replace(/^www\./, "").toLowerCase();
  }
}

function uniqueByHex(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = String(item.hex || "").toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function savePickedColorLocally({ color, tab }) {
  const host = normalizeHost(tab?.url || "");
  const data = await chrome.storage.local.get({
    [PICKER_STATE_KEY]: {
      history: [],
      favorites: [],
      palettes: [],
    },
  });
  const state = data[PICKER_STATE_KEY];
  const entry = {
    hex: color.toUpperCase(),
    host: host || "unknown site",
    url: tab?.url || "",
    pickedAt: new Date().toISOString(),
  };
  const history = uniqueByHex([entry, ...(state.history || [])]).slice(0, 30);
  await chrome.storage.local.set({
    [PICKER_STATE_KEY]: { ...state, history },
    [LAST_PICKED_KEY]: { ...entry, seen: false },
  });
  return entry;
}

async function syncPickedColor({ color, tab }) {
  try {
    const host = normalizeHost(tab?.url || "");
    const response = await colorMindFetch("/api/colors/saved", {
      method: "POST",
      body: JSON.stringify({
        hex: color,
        websiteHost: host,
        websiteUrl: tab?.url || "",
        source: "Extension",
      }),
    });
    return response;
  } catch {
    return { ok: false };
  }
}

async function openPickerPopup() {
  try {
    await chrome.action.setPopup({ popup: "popup.html" });
    await chrome.action.openPopup();
  } catch {
    await chrome.action.setBadgeBackgroundColor({ color: "#607553" });
    await chrome.action.setBadgeText({ text: "1" });
  }
}

async function handlePickedColor({ color, tab }) {
  if (!color) return { ok: false, message: "No color selected." };
  await savePickedColorLocally({ color, tab });
  const sync = await syncPickedColor({ color, tab });
  await chrome.storage.local.set({
    [LAST_PICKED_KEY]: {
      hex: color.toUpperCase(),
      host: normalizeHost(tab?.url || ""),
      url: tab?.url || "",
      pickedAt: new Date().toISOString(),
      synced: Boolean(sync?.ok),
      seen: false,
    },
  });
  await openPickerPopup();
  return { ok: true, synced: Boolean(sync?.ok) };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message?.type === "CM_PICKER_START_PICK") {
        const tabId = message.tabId;
        if (!tabId) {
          sendResponse({ ok: false, message: "No active tab found" });
          return;
        }
        chrome.tabs
          .sendMessage(tabId, { type: "CM_PICKER_PICK_COLOR" })
          .then((response) => {
            if (response?.ok && response.color) {
              return chrome.tabs.get(tabId).then((tab) => handlePickedColor({ color: response.color, tab }));
            }
            return chrome.tabs.sendMessage(tabId, {
              type: "CM_PICKER_TOAST",
              message: response?.message || "Color pick cancelled.",
            });
          })
          .catch(() => {});
        sendResponse({ ok: true });
        return;
      }

      if (message?.type === "CM_PICKER_PICK_COMPLETE") {
        const tab = message.tabId
          ? await chrome.tabs.get(message.tabId).catch(() => null)
          : sender?.tab || null;
        sendResponse(await handlePickedColor({ color: message.color, tab }));
        return;
      }

      if (message?.type === "CM_PICKER_SAVE_PALETTE") {
        sendResponse(
          await colorMindFetch("/api/color-palettes/saved", {
            method: "POST",
            body: JSON.stringify(message.payload || {}),
          }),
        );
        return;
      }

      if (message?.type === "CM_PICKER_LIST_PALETTES") {
        sendResponse(await colorMindFetch("/api/color-palettes/saved", { method: "GET" }));
        return;
      }

      if (message?.type === "CM_PICKER_SAVE_COLOR") {
        sendResponse(
          await colorMindFetch("/api/colors/saved", {
            method: "POST",
            body: JSON.stringify(message.payload || {}),
          }),
        );
        return;
      }

      if (message?.type === "CM_PICKER_SYNC_LOCAL") {
        const data = await chrome.storage.local.get({
          [PICKER_STATE_KEY]: {
            history: [],
            favorites: [],
            palettes: [],
          },
        });
        const state = data[PICKER_STATE_KEY];
        let colorCount = 0;
        let paletteCount = 0;

        for (const item of [...(state.history || []), ...(state.favorites || [])]) {
          const response = await colorMindFetch("/api/colors/saved", {
            method: "POST",
            body: JSON.stringify({
              hex: item.hex,
              websiteHost: item.host,
              websiteUrl: item.url,
              favorite: (state.favorites || []).some((favorite) => favorite.hex === item.hex),
              source: "Extension",
            }),
          });
          if (response?.ok) colorCount += 1;
        }

        for (const item of state.palettes || []) {
          const response = await colorMindFetch("/api/color-palettes/saved", {
            method: "POST",
            body: JSON.stringify({
              name: item.name,
              websiteHost: item.host || item.websiteHost,
              websiteUrl: item.url || item.websiteUrl,
              colors: item.colors || [],
              roles: item.roles || [],
              source: "Extension",
            }),
          });
          if (response?.ok) paletteCount += 1;
        }

        sendResponse({ ok: true, colorCount, paletteCount });
        return;
      }

      if (message?.type === "CM_PICKER_SIGN_IN") {
        await chrome.tabs.create({ url: `${COLOR_MIND_ORIGIN}/login` });
        sendResponse({ ok: true });
        return;
      }

      sendResponse({ ok: false, message: "Unknown ColorMind Picker request" });
    } catch (error) {
      sendResponse({ ok: false, message: error?.message || "ColorMind Picker is unavailable" });
    }
  })();

  return true;
});

chrome.action.onClicked.addListener((tab) => {
  if (!tab?.id) return;
  chrome.tabs
    .sendMessage(tab.id, { type: "CM_PICKER_PICK_COLOR" })
    .then((response) => {
      if (response?.ok && response.color) {
        return handlePickedColor({ color: response.color, tab });
      }
      return chrome.tabs.sendMessage(tab.id, {
        type: "CM_PICKER_TOAST",
        message: response?.message || "Color pick cancelled.",
      });
    })
    .catch(() => {
      chrome.action.setBadgeBackgroundColor({ color: "#b45309" });
      chrome.action.setBadgeText({ text: "!" });
    });
});
