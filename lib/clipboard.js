import { trackEvent } from "@/lib/analytics";

/*
 * Copying has to work everywhere this site is embedded — including previews and
 * plain-http origins where the async Clipboard API is missing or refuses the
 * write. So: try the modern API, fall back to the old selection trick, and
 * report the outcome either way. A failed copy must never look like a no-op.
 */

const legacyCopy = (text) => {
  if (typeof document === "undefined" || typeof document.execCommand !== "function") {
    return false;
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.style.position = "fixed";
  area.style.top = "-1000px";
  area.style.left = "-1000px";
  area.style.opacity = "0";

  const selection = typeof document.getSelection === "function" ? document.getSelection() : null;
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  document.body.appendChild(area);

  let copied = false;
  try {
    area.select();
    area.setSelectionRange(0, text.length);
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  document.body.removeChild(area);

  if (selection) {
    selection.removeAllRanges();
    if (previousRange) selection.addRange(previousRange);
  }

  return copied;
};

const asyncClipboardCopy = async (text) => {
  if (typeof navigator === "undefined") return false;
  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") return false;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* Permission denied, or not allowed inside this frame — fall through. */
    return false;
  }
};

export async function copyText(value, label = "Copied", payload = {}) {
  const text = String(value ?? "");
  let copied = await asyncClipboardCopy(text);

  if (!copied) copied = legacyCopy(text);

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("colormind:copy", {
        detail: { label, copied },
      }),
    );
  }

  trackEvent("copy_to_clipboard", {
    copy_label: label,
    copied,
    ...payload,
  });

  return copied;
}
