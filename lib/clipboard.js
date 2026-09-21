import { trackEvent } from "@/lib/analytics";

export async function copyText(value, label = "Copied", payload = {}) {
  if (typeof navigator === "undefined" || !navigator.clipboard) return false;
  await navigator.clipboard.writeText(String(value ?? ""));

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("colormind:copy", {
        detail: { label },
      }),
    );
  }

  trackEvent("copy_to_clipboard", {
    copy_label: label,
    ...payload,
  });

  return true;
}
