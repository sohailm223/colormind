const VAULT_ORIGIN = "http://localhost:3000";

const hostTitle = document.querySelector("#hostTitle");
const siteHost = document.querySelector("#siteHost");
const matchCount = document.querySelector("#matchCount");
const list = document.querySelector("#passwordList");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const toast = document.querySelector("#toast");
const signInButton = document.querySelector("#signIn");

let currentTab = null;
let currentHost = "";
let savedItems = [];

function makePassword(length = 18) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => chars[value % chars.length]).join("");
}

function notify(message) {
  toast.textContent = message;
  window.setTimeout(() => {
    toast.textContent = "";
  }, 1800);
}

function setSignedInState(isSignedIn) {
  signInButton.style.display = isSignedIn ? "none" : "grid";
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

function faviconFor(item) {
  const host = normalizeHost(item.websiteUrl || item.websiteName);
  return host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64` : "";
}

function isMatch(item) {
  const itemHost = normalizeHost(item.websiteUrl || item.websiteName);
  return itemHost && currentHost && (itemHost === currentHost || currentHost.endsWith(`.${itemHost}`));
}

async function sendToActiveTab(message) {
  if (!currentTab?.id) return null;
  try {
    return await chrome.tabs.sendMessage(currentTab.id, message);
  } catch {
    return null;
  }
}

async function vaultRequest(message) {
  return chrome.runtime.sendMessage(message);
}

async function openSignIn() {
  await vaultRequest({ type: "CM_VAULT_SIGN_IN" });
}

async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab || null;
  currentHost = normalizeHost(tab?.url || "");
  hostTitle.textContent = currentHost || "This website";
  siteHost.textContent = currentHost || "No website detected";

  const formData = await sendToActiveTab({ type: "CM_VAULT_FORM_VALUES" });
  if (formData?.username) usernameInput.value = formData.username;
  if (formData?.password) passwordInput.value = formData.password;
}

function renderItems() {
  const matches = savedItems.filter(isMatch);
  matchCount.textContent = `${matches.length} ${matches.length === 1 ? "match" : "matches"}`;
  setSignedInState(true);

  if (!matches.length) {
    list.innerHTML = `
      <div class="empty">
        No saved password for this site yet. Fill the form below or save directly from a login form.
      </div>
    `;
    return;
  }

  list.innerHTML = matches
    .map(
      (item) => `
        <article class="credential" data-id="${item._id}">
          <div class="credential-top">
            <img class="favicon" src="${faviconFor(item)}" alt="" />
            <div class="credential-main">
              <p class="credential-name">${escapeHtml(item.websiteName || currentHost)}</p>
              <p class="credential-user">${escapeHtml(item.username || "No username saved")}</p>
            </div>
            <span class="pill">${escapeHtml(item.category || "Login")}</span>
          </div>
          <div class="credential-actions">
            <button type="button" data-action="fill">Fill</button>
            <button type="button" data-action="copy-user">Copy user</button>
            <button type="button" data-action="copy-pass" class="primary">Copy pass</button>
          </div>
        </article>
      `,
    )
    .join("");
}

async function loadVaultItems() {
  list.innerHTML = `<div class="empty">Checking your ColorMind Vault...</div>`;
  const response = await vaultRequest({ type: "CM_VAULT_LIST" });
  if (!response?.ok) {
    setSignedInState(false);
    list.innerHTML = `
      <div class="signin-card">
        <p>Sign in to ColorMind on localhost to view and autofill saved passwords for this website.</p>
        <button id="emptySignIn" type="button">Sign in to ColorMind</button>
      </div>
    `;
    list.querySelector("#emptySignIn")?.addEventListener("click", openSignIn);
    notify(response?.message || "Sign in required");
    return;
  }
  savedItems = response.items || [];
  renderItems();
}

async function revealPassword(item) {
  const response = await vaultRequest({ type: "CM_VAULT_REVEAL", id: item._id });
  if (!response?.ok) {
    notify(response?.message || "Could not reveal password");
    return "";
  }
  return response.password || "";
}

list.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const card = button.closest("[data-id]");
  const item = savedItems.find((entry) => entry._id === card?.dataset.id);
  if (!item) return;

  const action = button.dataset.action;
  if (action === "copy-user") {
    await navigator.clipboard.writeText(item.username || "");
    notify("Username copied");
    return;
  }

  const password = await revealPassword(item);
  if (!password) return;

  if (action === "copy-pass") {
    await navigator.clipboard.writeText(password);
    notify("Password copied");
    return;
  }

  if (action === "fill") {
    await sendToActiveTab({ type: "CM_VAULT_FILL", username: item.username || "", password });
    notify("Filled login form");
  }
});

document.querySelector("#generate").addEventListener("click", () => {
  passwordInput.value = makePassword();
  notify("Generated");
});

document.querySelector("#togglePassword").addEventListener("click", () => {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
});

document.querySelector("#save").addEventListener("click", async () => {
  if (!currentHost || !passwordInput.value.trim()) {
    notify("Website and password required");
    return;
  }

  const response = await vaultRequest({
    type: "CM_VAULT_SAVE",
    payload: {
      websiteName: currentHost,
      websiteUrl: currentTab?.url || `https://${currentHost}`,
      username: usernameInput.value,
      password: passwordInput.value,
      category: "Login",
      notes: "Saved from ColorMind Vault extension",
      favorite: false,
    },
  });

  if (!response?.ok) {
    notify(response?.message || "Could not save");
    return;
  }
  notify("Saved to Vault");
  await loadVaultItems();
});

document.querySelector("#refresh").addEventListener("click", loadVaultItems);

document.querySelector("#openVault").addEventListener("click", () => {
  chrome.tabs.create({ url: `${VAULT_ORIGIN}/tools/password-generator/saved` });
});

signInButton?.addEventListener("click", openSignIn);

passwordInput.value = makePassword();
loadCurrentTab().then(loadVaultItems);
