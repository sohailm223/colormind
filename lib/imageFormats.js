/**
 * AVIF support shared by the image tools.
 *
 * Decoding AVIF is safe everywhere modern, but *encoding* through a canvas is
 * not universal — Safari cannot encode it at all and Firefox only recently
 * added it. So the tools offer AVIF, ask this helper first, and fall back to
 * WebP rather than handing back a file whose extension lies about its bytes.
 */
export const AVIF_FORMAT = "avif";
export const AVIF_MIME = "image/avif";
export const AVIF_FALLBACK_FORMAT = "webp";
export const AVIF_FALLBACK_MIME = "image/webp";

let avifEncodeSupport = null;
let pendingProbe = null;

export function canEncodeAvif() {
  if (avifEncodeSupport !== null) return Promise.resolve(avifEncodeSupport);
  if (typeof document === "undefined") return Promise.resolve(false);
  if (pendingProbe) return pendingProbe;

  pendingProbe = new Promise((resolve) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 2;
      canvas.height = 2;
      canvas.toBlob(
        (blob) => {
          // A browser that cannot encode AVIF silently returns a PNG blob.
          avifEncodeSupport = Boolean(blob && blob.type === AVIF_MIME);
          pendingProbe = null;
          resolve(avifEncodeSupport);
        },
        AVIF_MIME,
        0.8,
      );
    } catch {
      avifEncodeSupport = false;
      pendingProbe = null;
      resolve(false);
    }
  });

  return pendingProbe;
}
