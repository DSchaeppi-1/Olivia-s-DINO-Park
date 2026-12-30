import type { SaveStore } from './save';

const TABLE = 'saves';

/** Keeps saves in IndexedDB, on the tablet only. */
export function browserStore(factory: IDBFactory = indexedDB, name = 'dino-park'): SaveStore {
  const open = () =>
    new Promise<IDBDatabase>((resolve, reject) => {
      const request = factory.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(TABLE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

  const run = async <T>(mode: IDBTransactionMode, work: (table: IDBObjectStore) => IDBRequest<T> | undefined) => {
    const db = await open();
    try {
      return await new Promise<T | undefined>((resolve, reject) => {
        const change = db.transaction(TABLE, mode, { durability: 'strict' });
        let request: IDBRequest<T> | undefined;
        change.oncomplete = () => resolve(request?.result);
        change.onabort = () => reject(change.error);
        try {
          request = work(change.objectStore(TABLE));
        } catch (error) {
          // Without this the browser would still keep whatever was written before the error.
          change.abort();
          reject(error);
        }
      });
    } finally {
      db.close();
    }
  };

  return {
    read: (key) => run<string>('readonly', (table) => table.get(key)),
    write: async (entries) => {
      await run('readwrite', (table) => {
        for (const [key, text] of Object.entries(entries)) table.put(text, key);
        return undefined;
      });
    },
  };
}

/** Asks Android not to clear the save when the tablet runs low on space. False if it won't promise. */
export async function keepForever(storage: Partial<StorageManager> | undefined = navigator.storage): Promise<boolean> {
  try {
    if (await storage?.persisted?.()) return true;
    return (await storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
