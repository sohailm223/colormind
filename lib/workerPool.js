// app/lib/workerPool.js
// Simple worker-pool that creates workers from an inline worker string.
// Usage: const pool = createWorkerPool({ size: 3 });
// pool.submit({ id, ab, fileType, outMime, quality, maxDim, onMessage });

export default function createWorkerPool({ size = 2 } = {}) {
  // Worker source (same code as used inline in previous examples)
  const workerSrc = `self.onmessage = async function (e) {
    const { id, arrayBuffer, fileType, outMime, quality, maxDim } = e.data;
    try {
      const blob = new Blob([arrayBuffer], { type: fileType });
      const bitmap = await createImageBitmap(blob);
      let width = bitmap.width, height = bitmap.height;
      if (Math.max(width, height) > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      if (typeof OffscreenCanvas !== 'undefined') {
        const off = new OffscreenCanvas(width, height);
        const ctx = off.getContext('2d');
        ctx.drawImage(bitmap, 0, 0, width, height);
        const outType = outMime || fileType;
        const blobOptimized = await off.convertToBlob({ type: outType, quality });
        const ab = await blobOptimized.arrayBuffer();
        self.postMessage({ id, ok: true, arrayBuffer: ab, size: ab.byteLength }, [ab]);
        return;
      }
      // fallback: return original arrayBuffer for main-thread handling
      const ab = await blob.arrayBuffer();
      self.postMessage({ id, ok: false, reason: 'NO_OFFSCREEN', arrayBuffer: ab }, [ab]);
    } catch (err) {
      self.postMessage({ id, ok: false, error: err?.message || String(err) });
    }
  };`;

  const blob = new Blob([workerSrc], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);

  const workers = Array.from({ length: size }).map(() => {
    const w = new Worker(url);
    w.busy = false;
    return w;
  });

  // free the created blob URL (workers already have it loaded)
  URL.revokeObjectURL(url);

  const queue = [];

  function runNext() {
    const idle = workers.find((w) => !w.busy);
    if (!idle) return;
    const job = queue.shift();
    if (!job) return;

    idle.busy = true;
    const { id, ab, fileType, outMime, quality, maxDim, onMessage } = job;

    const handler = (e) => {
      try {
        onMessage && onMessage(e.data);
      } catch (err) {
        // swallow handler errors
        console.error("worker onMessage handler error", err);
      } finally {
        idle.removeEventListener("message", handler);
        idle.busy = false;
        // schedule next job
        runNext();
      }
    };

    idle.addEventListener("message", handler);
    idle.postMessage({ id, arrayBuffer: ab, fileType, outMime, quality, maxDim }, [ab]);
  }

  return {
    submit(job) {
      // job: { id, ab, fileType, outMime, quality, maxDim, onMessage }
      queue.push(job);
      // try to run immediately
      runNext();
    },
    terminate() {
      workers.forEach((w) => {
        try { w.terminate(); } catch (e) {}
      });
    },
  };
}
