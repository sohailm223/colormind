// workers/imageWorker.js (string content to be used by Blob in client)
/* Worker expects message:
  {
    id,
    arrayBuffer,
    fileType,
    outMime,
    quality,
    maxDim
  }
  Worker will attempt OffscreenCanvas path, otherwise returns NO_OFFSCREEN with arrayBuffer.
*/
self.onmessage = async function (e) {
  const { id, arrayBuffer, fileType, outMime, quality, maxDim } = e.data;
  try {
    const blob = new Blob([arrayBuffer], { type: fileType });
    const bitmap = await createImageBitmap(blob);
    let width = bitmap.width;
    let height = bitmap.height;
    if (Math.max(width, height) > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    if (typeof OffscreenCanvas !== "undefined") {
      const off = new OffscreenCanvas(width, height);
      const ctx = off.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, width, height);
      const outType = outMime || fileType;
      const blobOptimized = await off.convertToBlob({ type: outType, quality });
      const ab = await blobOptimized.arrayBuffer();
      self.postMessage({ id, ok: true, arrayBuffer: ab, size: ab.byteLength }, [ab]);
      return;
    }

    // fallback — notify main thread to process buffer on main thread
    const ab = await blob.arrayBuffer();
    self.postMessage({ id, ok: false, reason: "NO_OFFSCREEN", arrayBuffer: ab }, [ab]);
  } catch (err) {
    self.postMessage({ id, ok: false, error: err?.message || String(err) });
  }
};
