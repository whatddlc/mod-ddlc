const databaseName = "meet-jewlid-web-port-v1";

function openGameDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("game");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withGameStore(mode, operation) {
  const database = await openGameDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("game", mode);
      const request = operation(transaction.objectStore("game"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    database.close();
  }
}

export function readGame() {
  return withGameStore("readonly", store => store.get("active"));
}

export function storeGame(record) {
  return withGameStore("readwrite", store => store.put(record, "active"));
}

export function removeGame() {
  return withGameStore("readwrite", store => store.delete("active"));
}
