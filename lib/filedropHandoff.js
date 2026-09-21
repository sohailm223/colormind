const DB_NAME = "colormind_filedrops_handoff";
const STORE_NAME = "handoff";
const HANDOFF_KEY = "latest";

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }

    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open file handoff storage."));
  });
}

function withStore(mode, callback) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, mode);
        const store = transaction.objectStore(STORE_NAME);
        const result = callback(store);

        transaction.oncomplete = () => {
          db.close();
          resolve(result);
        };
        transaction.onerror = () => {
          db.close();
          reject(transaction.error || new Error("File handoff storage failed."));
        };
      }),
  );
}

export async function saveFileDropHandoff(files, expiryDays = 5) {
  const payload = {
    files: Array.from(files || []),
    expiryDays,
    createdAt: Date.now(),
  };

  await withStore("readwrite", (store) => {
    store.put(payload, HANDOFF_KEY);
  });

  return payload.files.length;
}

export async function consumeFileDropHandoff() {
  const payload = await withStore(
    "readwrite",
    (store) =>
      new Promise((resolve, reject) => {
        const request = store.get(HANDOFF_KEY);
        request.onsuccess = () => {
          store.delete(HANDOFF_KEY);
          resolve(request.result || null);
        };
        request.onerror = () => reject(request.error || new Error("Could not read file handoff."));
      }),
  );

  return payload;
}
