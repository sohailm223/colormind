self.onmessage = async (e) => {
  const { id, ab, fileType, outMime, quality, maxDim } = e.data;

  try {
    // If OffscreenCanvas not supported, ask main thread to handle
    if (typeof OffscreenCanvas === "undefined") {
      self.postMessage(
        { ok: false, id, reason: "NO_OFFSCREEN", arrayBuffer: ab },
        [ab]
      );
      return;
    }

    const inputBlob = new Blob([ab], { type: fileType });
    const bitmap = await createImageBitmap(inputBlob);

    let w = bitmap.width;
    let h = bitmap.height;

    // If we somehow got invalid dimensions, bail out to main thread
    if (!w || !h) {
      self.postMessage(
        { ok: false, id, reason: "NO_OFFSCREEN", arrayBuffer: ab },
        [ab]
      );
      return;
    }

    let targetW = w;
    let targetH = h;

    if (maxDim && Math.max(w, h) > maxDim) {
      const scale = maxDim / Math.max(w, h);
      targetW = Math.max(1, Math.round(w * scale));
      targetH = Math.max(1, Math.round(h * scale));
    }

    // Extra guard: never 0
    if (!targetW || !targetH) {
      self.postMessage(
        { ok: false, id, reason: "NO_OFFSCREEN", arrayBuffer: ab },
        [ab]
      );
      return;
    }

    const canvas = new OffscreenCanvas(targetW, targetH);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const outBlob = await canvas.convertToBlob({
      type: outMime || fileType,
      quality,
    });

    const outAb = await outBlob.arrayBuffer();

    self.postMessage({ ok: true, id, arrayBuffer: outAb }, [outAb]);
  } catch (err) {
    // Any failure in the worker -> ask main thread to do it instead
    try {
      self.postMessage(
        { ok: false, id, reason: "NO_OFFSCREEN", arrayBuffer: ab },
        [ab]
      );
    } catch {
      self.postMessage({
        ok: false,
        id,
        error: err?.message || String(err),
      });
    }
  }
};
