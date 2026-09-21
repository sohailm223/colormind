const CM_SELECTOR =
  'input[type="password"], input[autocomplete="current-password"], input[autocomplete="new-password"]';

let activePasswordInput = null;
let savePanel = null;
let vaultToast = null;
let autoFillStarted = false;
let autoFillCompleted = false;

function escapeAttr(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function showVaultToast(message) {
  vaultToast?.remove();
  vaultToast = document.createElement("div");
  vaultToast.className = "cm-vault-toast";
  vaultToast.textContent = message;
  document.body.appendChild(vaultToast);
  window.setTimeout(() => {
    vaultToast?.remove();
    vaultToast = null;
  }, 2200);
}

function visibleInput(input) {
  const rect = input.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function normalizeHost(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return String(value || "")
      .replace(/^https?:\/\//i, "")
      .split("/")[0]
      .replace(/^www\./, "")
      .toLowerCase();
  }
}

function currentHost() {
  return normalizeHost(location.href);
}

function isHostMatch(item) {
  const itemHost = normalizeHost(item?.websiteUrl || item?.websiteName);
  const host = currentHost();
  return itemHost && host && (itemHost === host || host.endsWith(`.${itemHost}`));
}

function findLoginForm(from = document) {
  const passwordInput = Array.from(from.querySelectorAll(CM_SELECTOR)).find(visibleInput);
  if (!passwordInput) return null;
  const form = passwordInput.closest("form") || document;
  const usernameInput = Array.from(
    form.querySelectorAll('input[type="email"], input[type="text"], input[name*="user" i], input[name*="email" i], input[autocomplete="username"]'),
  ).find((input) => input !== passwordInput && visibleInput(input));
  return { form, usernameInput, passwordInput };
}

function prepareForVaultFill(input) {
  if (!input) return;
  input.setAttribute("autocomplete", input.type === "password" ? "current-password" : "username");
  input.dataset.cmVaultAutofill = "true";
}

function setNativeValue(input, value) {
  const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function fillLogin(login, username, password) {
  if (!login?.passwordInput || !password) return false;

  prepareForVaultFill(login.usernameInput);
  prepareForVaultFill(login.passwordInput);

  if (login.usernameInput && username) setNativeValue(login.usernameInput, username);
  setNativeValue(login.passwordInput, password);
  autoFillCompleted = true;
  return true;
}

function positionFieldButton(button, input, offset = 38) {
  const rect = input.getBoundingClientRect();
  button.style.top = `${window.scrollY + rect.top + rect.height / 2 - 14}px`;
  button.style.left = `${window.scrollX + rect.right - offset}px`;
}

function renderEyeIcon(hidden) {
  return hidden
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="m4 4 16 16"/></svg>`;
}

function updateRevealButton(button, input) {
  const hidden = input.type === "password";
  button.innerHTML = renderEyeIcon(hidden);
  button.setAttribute("aria-label", hidden ? "Show password" : "Hide password");
  button.title = hidden ? "Show password" : "Hide password";
}

function injectRevealButton(input) {
  if (input.dataset.cmVaultRevealReady) return null;
  input.dataset.cmVaultRevealReady = "true";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "cm-vault-reveal-button";
  updateRevealButton(button, input);
  document.body.appendChild(button);

  const reposition = () => positionFieldButton(button, input, 70);
  reposition();
  window.addEventListener("scroll", reposition, { passive: true });
  window.addEventListener("resize", reposition);

  button.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    updateRevealButton(button, input);
    input.focus();
  });

  return { button, reposition };
}

function getBestMatch(items) {
  const matches = (items || []).filter(isHostMatch);
  if (!matches.length) return null;
  return matches.find((item) => item.favorite) || matches[0];
}

function revealAndFill(item, login) {
  if (!item?._id || !login?.passwordInput) return;
  chrome.runtime.sendMessage({ type: "CM_VAULT_REVEAL", id: item._id }, (response) => {
    if (!response?.ok || !response.password) return;
    fillLogin(login, item.username || "", response.password);
  });
}

function autoFillFromVault() {
  if (autoFillStarted || autoFillCompleted || !currentHost()) return;
  const login = findLoginForm();
  if (!login?.passwordInput) return;

  autoFillStarted = true;
  prepareForVaultFill(login.usernameInput);
  prepareForVaultFill(login.passwordInput);

  chrome.runtime.sendMessage({ type: "CM_VAULT_LIST" }, (response) => {
    if (!response?.ok) return;
    const match = getBestMatch(response.items);
    if (!match) return;
    revealAndFill(match, login);
  });
}

function scheduleAutoFill() {
  if (autoFillCompleted) return;
  window.setTimeout(autoFillFromVault, 250);
  window.setTimeout(() => {
    autoFillStarted = false;
    autoFillFromVault();
  }, 1000);
  window.setTimeout(() => {
    autoFillStarted = false;
    autoFillFromVault();
  }, 2200);
}

function injectFieldButtons() {
  document.querySelectorAll(CM_SELECTOR).forEach((input) => {
    if (!visibleInput(input) || input.dataset.cmVaultReady) return;
    input.dataset.cmVaultReady = "true";
    injectRevealButton(input);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "cm-vault-field-button";
    button.innerHTML = `<img src="${chrome.runtime.getURL("vault-icon.png")}" alt="" />`;
    button.setAttribute("aria-label", "Open ColorMind Vault");
    button.title = "Open ColorMind Vault";
    document.body.appendChild(button);
    positionFieldButton(button, input);

    const reposition = () => positionFieldButton(button, input);
    window.addEventListener("scroll", reposition, { passive: true });
    window.addEventListener("resize", reposition);

    button.addEventListener("click", () => {
      activePasswordInput = input;
      chrome.runtime.sendMessage({ type: "CM_VAULT_LIST" }, (response) => {
        if (!response?.ok) {
          showSavePanel(findLoginForm() || { passwordInput: input }, "Sign in to ColorMind first, then save this login.");
          return;
        }
        showSavePanel(findLoginForm() || { passwordInput: input }, "Use the extension popup to fill saved passwords, or save this one.");
      });
    });
  });

  scheduleAutoFill();
}

function showSavePanel(login, helper = "Save this login to ColorMind Vault.") {
  if (!login?.passwordInput) return;
  const needsSignIn = /sign in/i.test(helper);
  savePanel?.remove();
  savePanel = document.createElement("aside");
  savePanel.className = "cm-vault-save-panel";
  savePanel.innerHTML = `
    <header>
      <span class="cm-vault-mark"><img src="${chrome.runtime.getURL("vault-icon.png")}" alt="" /></span>
      <div>
        <h2>Save password?</h2>
        <p>${escapeHtml(helper)}</p>
      </div>
    </header>
    <form>
      <label>
        Website
        <input name="website" value="${escapeAttr(location.hostname.replace(/^www\./, ""))}" />
      </label>
      <label>
        Login URL
        <input name="loginUrl" value="${escapeAttr(location.href)}" />
      </label>
      <label>
        Username
        <input name="username" value="${escapeAttr(login.usernameInput?.value || "")}" />
      </label>
      <label>
        Password
        <input name="password" type="password" value="${escapeAttr(login.passwordInput.value || "")}" />
      </label>
      ${needsSignIn ? `<button class="cm-vault-signin-action" type="button" data-action="signin">Sign in to ColorMind</button>` : ""}
      <div class="cm-vault-save-actions">
        <button type="button" data-action="dismiss">Not now</button>
        <button type="submit">Save to Vault</button>
      </div>
    </form>
  `;
  document.body.appendChild(savePanel);

  savePanel.querySelector("[data-action='dismiss']").addEventListener("click", () => savePanel?.remove());
  savePanel.querySelector("[data-action='signin']")?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "CM_VAULT_SIGN_IN" });
  });
  savePanel.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const submitButton = event.currentTarget.querySelector("button[type='submit']");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Saving...";
    }
    const form = new FormData(event.currentTarget);
    chrome.runtime.sendMessage(
      {
        type: "CM_VAULT_SAVE",
        payload: {
          websiteName: String(form.get("website") || location.hostname),
          websiteUrl: String(form.get("loginUrl") || location.href),
          username: String(form.get("username") || ""),
          password: String(form.get("password") || ""),
          category: "Login",
          notes: "Saved from ColorMind Vault extension",
          favorite: false,
        },
      },
      (response) => {
        if (response?.ok) {
          savePanel.querySelector("p").textContent = "Saved to ColorMind Vault.";
          showVaultToast("Password saved to ColorMind Vault");
          window.setTimeout(() => {
            savePanel?.remove();
            savePanel = null;
          }, 650);
        } else {
          savePanel.querySelector("p").textContent = response?.message || "Could not save. Sign in on ColorMind first.";
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Save to Vault";
          }
        }
      },
    );
  });
}

document.addEventListener(
  "submit",
  (event) => {
    const login = findLoginForm(event.target);
    if (login?.passwordInput?.value) {
      window.setTimeout(() => showSavePanel(login), 350);
    }
  },
  true,
);

document.addEventListener(
  "input",
  (event) => {
    if (event.target?.matches?.(CM_SELECTOR)) {
      activePasswordInput = event.target;
    }
  },
  true,
);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "CM_VAULT_FORM_VALUES") {
    const login = findLoginForm();
    sendResponse({
      username: login?.usernameInput?.value || "",
      password: login?.passwordInput?.value || "",
    });
    return;
  }

  if (message?.type === "CM_VAULT_FILL") {
    const login = findLoginForm() || { passwordInput: activePasswordInput };
    const ok = fillLogin(login, message.username || "", message.password || "");
    sendResponse({ ok });
    return;
  }

});

injectFieldButtons();
scheduleAutoFill();
new MutationObserver(injectFieldButtons).observe(document.documentElement, { childList: true, subtree: true });
