const COLOR_MIND_URL = "http://localhost:3000/tools/palette-studio";
const LAST_PICKED_KEY = "cmPickerLastPicked";

const shell = document.querySelector(".picker-shell");
const siteHost = document.querySelector("#siteHost");
const recentGrid = document.querySelector("#recentGrid");
const pickedRecentGrid = document.querySelector("#pickedRecentGrid");
const pickedColorLabel = document.querySelector("#pickedColorLabel");
const pickedSwatch = document.querySelector("#pickedSwatch");
const toast = document.querySelector("#toast");
const analysisProgress = document.querySelector("#analysisProgress");
const detectedPalette = document.querySelector("#detectedPalette");
const paletteSummary = document.querySelector("#paletteSummary");
const paletteName = document.querySelector("#paletteName");
const accountStatus = document.querySelector("#accountStatus");
const pickedSaveStatus = document.querySelector("#pickedSaveStatus");
const localColorCount = document.querySelector("#localColorCount");
const localPaletteCount = document.querySelector("#localPaletteCount");
const syncTarget = document.querySelector("#syncTarget");

const views = {
  home: document.querySelector("#homeView"),
  picking: document.querySelector("#pickingView"),
  picked: document.querySelector("#pickedView"),
  analyzing: document.querySelector("#analyzingView"),
  palette: document.querySelector("#paletteView"),
  settings: document.querySelector("#settingsView"),
};

let currentTab = null;
let currentHost = "";
let pickedColor = "";
let detectedColors = [];
let analyzeTimer = null;
let signedIn = false;
let colorState = {
  history: [],
  favorites: [],
  palettes: [],
};

function notify(message) {
  toast.textContent = message;
  window.setTimeout(() => {
    toast.textContent = "";
  }, 1800);
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeHost(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return String(value || "").replace(/^www\./, "").toLowerCase();
  }
}

function setView(name) {
  shell.dataset.view = name;
  Object.entries(views).forEach(([key, element]) => {
    element.hidden = key !== name;
  });
}

async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab || null;
  currentHost = normalizeHost(tab?.url || "");
  siteHost.textContent = currentHost || "No website detected";
  paletteName.value = `${currentHost || "Website"} Palette`;
  await chrome.action.setPopup({ popup: "" }).catch(() => {});
}

async function sendToActiveTab(message) {
  if (!currentTab?.id) return null;
  try {
    return await chrome.tabs.sendMessage(currentTab.id, message);
  } catch {
    return null;
  }
}

function uniqueByHex(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.hex.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function colorEntry(hex) {
  return {
    hex: hex.toUpperCase(),
    host: currentHost || "unknown site",
    url: currentTab?.url || "",
    pickedAt: new Date().toISOString(),
  };
}

async function saveColorState(nextState = colorState) {
  colorState = nextState;
  await chrome.storage.local.set({ cmPickerState: colorState });
  renderRecent();
}

async function checkAccountStatus() {
  try {
    const response = await chrome.runtime.sendMessage({ type: "CM_PICKER_LIST_PALETTES" });
    signedIn = Boolean(response?.ok);
    accountStatus.textContent = signedIn
      ? "Signed in - palettes and colors sync to your account"
      : "Guest mode - saving locally on this device";
    accountStatus.classList.toggle("signed-in", signedIn);
  } catch {
    signedIn = false;
    accountStatus.textContent = "Guest mode - saving locally on this device";
  }
}

async function loadColorState() {
  const data = await chrome.storage.local.get({
    cmPickerState: {
      history: [],
      favorites: [],
      palettes: [],
    },
  });
  colorState = data.cmPickerState;
  renderRecent();
}

function renderRecentGrid(target) {
  const colors = colorState.history.slice(0, 10);
  const blanks = Math.max(0, 10 - colors.length);
  target.innerHTML = [
    ...colors.map(
      (item) => `
        <button class="recent-swatch ${item.hex === pickedColor ? "active" : ""}" type="button" data-color="${escapeHtml(item.hex)}" style="background:${escapeHtml(item.hex)}" title="${escapeHtml(item.hex)}"></button>
      `,
    ),
    ...Array.from({ length: blanks }, () => `<span class="recent-swatch empty-swatch"></span>`),
    `<button class="add-swatch" type="button" data-action="pick-more">Add</button>`,
  ].join("");
}

function renderRecent() {
  renderRecentGrid(recentGrid);
  renderRecentGrid(pickedRecentGrid);
  localColorCount.textContent = String((colorState.history || []).length);
  localPaletteCount.textContent = String((colorState.palettes || []).length);
  syncTarget.textContent = signedIn ? "Sanity account" : "Local only";
}

async function rememberColor(hex) {
  pickedColor = hex.toUpperCase();
  const history = uniqueByHex([colorEntry(pickedColor), ...colorState.history]).slice(0, 30);
  await saveColorState({ ...colorState, history });

  try {
    const response = await chrome.runtime.sendMessage({
      type: "CM_PICKER_SAVE_COLOR",
      payload: {
        hex: pickedColor,
        websiteHost: currentHost,
        websiteUrl: currentTab?.url || "",
        source: "Extension",
      },
    });
    signedIn = Boolean(response?.ok);
    pickedSaveStatus.textContent = response?.ok ? "Color saved to your account" : "Color saved locally on this device";
  } catch {
    signedIn = false;
    pickedSaveStatus.textContent = "Color saved locally on this device";
  }
}

function renderPicked() {
  pickedColorLabel.textContent = pickedColor || "#6F7C5E";
  pickedSwatch.style.background = pickedColor || "#6F7C5E";
  renderRecent();
}

async function startPick() {
  if (!currentTab?.id) {
    notify("No active website found");
    return;
  }

  const response = await chrome.runtime.sendMessage({
    type: "CM_PICKER_START_PICK",
    tabId: currentTab.id,
  });

  if (!response?.ok) {
    notify(response?.message || "Could not start color picker");
    return;
  }

  window.close();
}

function startAnalysisProgress() {
  analysisProgress.style.width = "0%";
  window.setTimeout(() => {
    analysisProgress.style.width = "58%";
  }, 80);
  analyzeTimer = window.setTimeout(() => {
    analysisProgress.style.width = "92%";
  }, 650);
}

function stopAnalysisProgress() {
  if (analyzeTimer) window.clearTimeout(analyzeTimer);
  analysisProgress.style.width = "100%";
}

function fallbackColors() {
  return colorState.history.slice(0, 8).map((item, index) => ({
    hex: item.hex,
    label: ["Primary", "Text", "Background", "Secondary", "Accent", "Accent", "Border", "Surface"][index] || "Color",
  }));
}

function renderDetectedPalette() {
  const colors = detectedColors.slice(0, 8);
  paletteSummary.textContent = `Detected ${colors.length} prominent colors from this page`;
  detectedPalette.innerHTML = colors
    .map(
      (item) => `
        <article class="detected-color">
          <span class="detected-chip" style="background:${escapeHtml(item.hex)}"></span>
          <strong>${escapeHtml(item.hex)}</strong>
          <small>${escapeHtml(item.label)}</small>
        </article>
      `,
    )
    .join("");
}

async function analyzeWebsite() {
  setView("analyzing");
  startAnalysisProgress();
  const response = await sendToActiveTab({ type: "CM_PICKER_ANALYZE" });
  stopAnalysisProgress();
  detectedColors = response?.colors?.length ? response.colors : fallbackColors();
  if (!detectedColors.length) {
    detectedColors = [
      { hex: "#6F7C5E", label: "Primary" },
      { hex: "#2F3A2E", label: "Text" },
      { hex: "#F5F5EE", label: "Background" },
      { hex: "#B7BFAE", label: "Secondary" },
    ];
  }
  renderDetectedPalette();
  window.setTimeout(() => setView("palette"), 300);
}

async function saveDetectedPalette() {
  if (!detectedColors.length) return notify("Analyze the website first");
  const palette = {
    id: crypto.randomUUID(),
    name: paletteName.value.trim() || `${currentHost || "Website"} Palette`,
    host: currentHost || "Website",
    url: currentTab?.url || "",
    colors: detectedColors.slice(0, 8).map((item) => item.hex),
    roles: detectedColors.slice(0, 8),
    savedAt: new Date().toISOString(),
  };

  const response = await chrome.runtime.sendMessage({
    type: "CM_PICKER_SAVE_PALETTE",
    payload: {
      name: palette.name,
      websiteHost: palette.host,
      websiteUrl: palette.url,
      colors: palette.colors,
      roles: palette.roles,
      source: "Extension",
    },
  });

  if (!response?.ok) {
    await saveColorState({
      ...colorState,
      palettes: [palette, ...colorState.palettes].slice(0, 20),
    });
    notify(response?.message?.toLowerCase().includes("sign in") ? "Saved locally - sign in to sync" : "Saved locally on this device");
    return;
  }

  await saveColorState({
    ...colorState,
    palettes: [response.palette || palette, ...colorState.palettes].slice(0, 20),
  });
  notify(response.duplicateUpdated ? "Existing website palette updated" : "Palette saved to your ColorMind account");
  window.setTimeout(() => setView("home"), 700);
}

async function saveFavorite(hex = pickedColor) {
  if (!hex) return notify("Pick a color first");
  const favorites = uniqueByHex([colorEntry(hex), ...colorState.favorites]).slice(0, 5);
  await saveColorState({ ...colorState, favorites });
  try {
    await chrome.runtime.sendMessage({
      type: "CM_PICKER_SAVE_COLOR",
      payload: {
        hex,
        websiteHost: currentHost,
        websiteUrl: currentTab?.url || "",
        favorite: true,
        source: "Extension",
      },
    });
  } catch {}
  notify(signedIn ? "Saved favorite to account" : "Saved favorite locally");
}

function paletteCss() {
  return detectedColors
    .slice(0, 8)
    .map((item, index) => `  --colormind-${index + 1}: ${item.hex};`)
    .join("\n");
}

async function copyPaletteCss() {
  if (!detectedColors.length) return notify("Analyze a website first");
  await navigator.clipboard.writeText(`:root {\n${paletteCss()}\n}`);
  notify("CSS variables copied");
}

async function copyPaletteJson() {
  if (!detectedColors.length) return notify("Analyze a website first");
  await navigator.clipboard.writeText(JSON.stringify({ name: paletteName.value, colors: detectedColors }, null, 2));
  notify("Palette JSON copied");
}

async function clearHistory() {
  await saveColorState({ ...colorState, history: [] });
  notify("Recent colors cleared");
}

function handleRecentClick(event) {
  const pickMore = event.target.closest("[data-action='pick-more']");
  if (pickMore) {
    startPick();
    return;
  }
  const swatch = event.target.closest("[data-color]");
  if (!swatch) return;
  pickedColor = swatch.dataset.color;
  renderPicked();
  setView("picked");
}

async function showLastPickedColor() {
  const data = await chrome.storage.local.get({ [LAST_PICKED_KEY]: null });
  const last = data[LAST_PICKED_KEY];
  if (!last?.hex || last.seen) return;
  pickedColor = last.hex.toUpperCase();
  pickedSaveStatus.textContent = last.synced ? "Color saved to your account" : "Color saved locally on this device";
  renderPicked();
  setView("picked");
  await chrome.storage.local.set({ [LAST_PICKED_KEY]: { ...last, seen: true } });
  await chrome.action.setBadgeText({ text: "" }).catch(() => {});
}

document.querySelector("#startPicker").addEventListener("click", startPick);
document.querySelector("#pickAnother").addEventListener("click", startPick);
document.querySelector("#cancelPicking").addEventListener("click", () => setView("home"));
document.querySelector("#analyzeWebsite").addEventListener("click", analyzeWebsite);
document.querySelector("#goPaletteFromPicked").addEventListener("click", analyzeWebsite);
document.querySelector("#cancelAnalyze").addEventListener("click", () => setView("home"));
document.querySelector("#cancelPalette").addEventListener("click", () => setView("home"));
document.querySelector("#backButton").addEventListener("click", () => setView("home"));
document.querySelector("#closeButton").addEventListener("click", () => window.close());
document.querySelector("#saveDetectedPalette").addEventListener("click", saveDetectedPalette);
document.querySelector("#favoriteColor").addEventListener("click", () => saveFavorite());
document.querySelector("#copyPaletteCss").addEventListener("click", copyPaletteCss);
document.querySelector("#copyPaletteJson").addEventListener("click", copyPaletteJson);
document.querySelector("#copyColor").addEventListener("click", async () => {
  if (!pickedColor) return notify("Pick a color first");
  await navigator.clipboard.writeText(pickedColor);
  notify("Color copied");
});
document.querySelector("#openColorMind").addEventListener("click", () => chrome.tabs.create({ url: COLOR_MIND_URL }));
document.querySelector("#openColorMindPicked").addEventListener("click", () => chrome.tabs.create({ url: COLOR_MIND_URL }));
document.querySelector("#openCurrentSite").addEventListener("click", () => {
  if (currentTab?.url) chrome.tabs.create({ url: currentTab.url });
});
document.querySelector("#clearColors").addEventListener("click", clearHistory);
document.querySelector("#clearColorsPicked").addEventListener("click", clearHistory);
recentGrid.addEventListener("click", handleRecentClick);
pickedRecentGrid.addEventListener("click", handleRecentClick);
document.querySelector("#copyColor").addEventListener("dblclick", () => saveFavorite());
document.querySelector("#settingsButton").addEventListener("click", () => setView("settings"));
document.querySelector("#syncLocalData").addEventListener("click", async () => {
  const response = await chrome.runtime.sendMessage({ type: "CM_PICKER_SYNC_LOCAL" });
  if (!response?.ok) {
    notify(response?.message || "Sign in before syncing");
    return;
  }
  notify(`Synced ${response.colorCount} colors and ${response.paletteCount} palettes`);
  await checkAccountStatus();
});
document.querySelector("#clearLocalData").addEventListener("click", async () => {
  colorState = { history: [], favorites: [], palettes: [] };
  await chrome.storage.local.set({ cmPickerState: colorState });
  renderRecent();
  notify("Local picker data cleared");
});

loadCurrentTab().then(async () => {
  await loadColorState();
  await checkAccountStatus();
  await showLastPickedColor();
});
