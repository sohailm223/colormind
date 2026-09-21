const VAULT_ORIGIN = "http://localhost:3000";

async function vaultFetch(path, options = {}) {
  const response = await fetch(`${VAULT_ORIGIN}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  return response.json();
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (message?.type === "CM_VAULT_LIST") {
        sendResponse(await vaultFetch("/api/vault/passwords", { method: "GET" }));
        return;
      }

      if (message?.type === "CM_VAULT_REVEAL") {
        sendResponse(await vaultFetch(`/api/vault/passwords/${message.id}/reveal`, { method: "POST" }));
        return;
      }

      if (message?.type === "CM_VAULT_SAVE") {
        sendResponse(
          await vaultFetch("/api/vault/passwords", {
            method: "POST",
            body: JSON.stringify(message.payload || {}),
          }),
        );
        return;
      }

      if (message?.type === "CM_VAULT_SIGN_IN") {
        await chrome.tabs.create({ url: `${VAULT_ORIGIN}/login` });
        sendResponse({ ok: true });
        return;
      }

      sendResponse({ ok: false, message: "Unknown Vault request" });
    } catch (error) {
      sendResponse({ ok: false, message: error?.message || "ColorMind Vault is unavailable" });
    }
  })();

  return true;
});
