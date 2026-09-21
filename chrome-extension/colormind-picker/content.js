let pickerToast = null;

function showPickerToast(message) {
  pickerToast?.remove();
  pickerToast = document.createElement("div");
  pickerToast.className = "cm-picker-toast";
  pickerToast.textContent = message;
  document.body.appendChild(pickerToast);
  window.setTimeout(() => {
    pickerToast?.remove();
    pickerToast = null;
  }, 2200);
}

function clamp(value) {
  return Math.max(0, Math.min(255, Number(value) || 0));
}

function rgbToHex(r, g, b) {
  return [r, g, b].map((value) => clamp(value).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function parseColor(value) {
  const color = String(value || "").trim();
  if (!color || color === "transparent" || color === "rgba(0, 0, 0, 0)") return "";
  if (/^#[0-9a-f]{3}$/i.test(color)) {
    return `#${color
      .slice(1)
      .split("")
      .map((char) => char + char)
      .join("")
      .toUpperCase()}`;
  }
  if (/^#[0-9a-f]{6}$/i.test(color)) return color.toUpperCase();
  const match = color.match(/rgba?\(([^)]+)\)/i);
  if (!match) return "";
  const [r, g, b, a = "1"] = match[1].split(",").map((part) => part.trim());
  if (Number(a) === 0) return "";
  return `#${rgbToHex(r, g, b)}`;
}

function colorWeight(hex, role) {
  const priority = {
    color: 7,
    backgroundColor: 6,
    borderTopColor: 2,
    borderRightColor: 2,
    borderBottomColor: 2,
    borderLeftColor: 2,
  }[role] || 1;
  return priority;
}

async function pickPageColor() {
  if (!window.EyeDropper) {
    return { ok: false, message: "Color picker is not supported on this browser." };
  }

  try {
    const result = await new EyeDropper().open();
    const color = result?.sRGBHex?.toUpperCase();
    if (!color) return { ok: false, message: "No color selected." };
    await navigator.clipboard.writeText(color).catch(() => {});
    showPickerToast(`${color} copied`);
    return { ok: true, color };
  } catch {
    return { ok: false, message: "Color pick cancelled." };
  }
}

function analyzePageColors() {
  const roles = ["color", "backgroundColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor"];
  const scores = new Map();
  const elements = Array.from(document.querySelectorAll("body, body *")).filter((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });

  elements.slice(0, 850).forEach((element) => {
    const style = getComputedStyle(element);
    roles.forEach((role) => {
      const hex = parseColor(style[role]);
      if (!hex) return;
      const rect = element.getBoundingClientRect();
      const areaBoost = Math.min(8, Math.max(1, Math.round((rect.width * rect.height) / 18000)));
      scores.set(hex, (scores.get(hex) || 0) + colorWeight(hex, role) * areaBoost);
    });
  });

  const labels = ["Primary", "Text", "Background", "Secondary", "Accent", "Accent", "Border", "Surface"];
  const colors = Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([hex], index) => ({ hex, label: labels[index] || "Color" }))
    .slice(0, 8);

  return { ok: true, colors };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "CM_PICKER_PICK_COLOR") {
    pickPageColor().then(sendResponse);
    return true;
  }

  if (message?.type === "CM_PICKER_ANALYZE") {
    sendResponse(analyzePageColors());
  }

  if (message?.type === "CM_PICKER_TOAST") {
    showPickerToast(message.message || "Color copied");
    sendResponse({ ok: true });
  }
});
