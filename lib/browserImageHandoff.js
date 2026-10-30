export const RESIZER_TO_OPTIMIZER_KEY = "pixholm-resized-images-v1";

const DB_NAME = "pixholm-image-handoff";
const DB_VERSION = 1;
const STORE_NAME = "files";

const openHandoffDb = () =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open handoff database."));
  });

const runStore = async (mode, callback) => {
  const db = await openHandoffDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const result = callback(store);

    transaction.oncomplete = () => {
      db.close();
      resolve(result);
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error || new Error("Image handoff database transaction failed."));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error("Image handoff database transaction aborted."));
    };
  });
};

export const saveImageHandoff = async (storageKey, entries) => {
  const transferId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const files = entries.map((entry, index) => ({
    id: `${transferId}:${index}`,
    transferId,
    index,
    name: entry.name,
    type: entry.type,
    lastModified: entry.lastModified,
    blob: entry.blob,
  }));

  await runStore("readwrite", (store) => {
    files.forEach((file) => store.put(file));
  });

  sessionStorage.setItem(
    storageKey,
    JSON.stringify({
      createdAt: Date.now(),
      transferId,
      count: files.length,
      files: files.map(({ index, name, type, lastModified }) => ({
        index,
        name,
        type,
        lastModified,
      })),
    }),
  );

  return transferId;
};

export const loadImageHandoff = async (storageKey) => {
  const raw = sessionStorage.getItem(storageKey);
  if (!raw) return null;

  sessionStorage.removeItem(storageKey);
  const payload = JSON.parse(raw);
  const files = Array.isArray(payload.files) ? payload.files : [];
  if (!payload.transferId || !files.length) return null;

  const records = await Promise.all(
    files.map(
      (file) =>
        new Promise((resolve, reject) => {
          openHandoffDb()
            .then((db) => {
              const transaction = db.transaction(STORE_NAME, "readonly");
              const store = transaction.objectStore(STORE_NAME);
              const request = store.get(`${payload.transferId}:${file.index}`);
              request.onsuccess = () => {
                db.close();
                resolve(request.result || null);
              };
              request.onerror = () => {
                db.close();
                reject(request.error || new Error("Could not read handed-off image."));
              };
            })
            .catch(reject);
        }),
    ),
  );

  await runStore("readwrite", (store) => {
    files.forEach((file) => store.delete(`${payload.transferId}:${file.index}`));
  });

  return records.filter(Boolean).sort((a, b) => a.index - b.index);
};
