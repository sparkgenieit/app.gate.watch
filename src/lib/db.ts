import type { Visitor } from './api';
const DB = 'GateWatchDB'; const STORE = 'offlineVisitors'; let db: IDBDatabase | null = null;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => { const d = req.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function ensureDB() { if (!db) db = await openDB(); return db!; }

export async function saveOfflineVisitor(v: Omit<Visitor, 'id'>) {
  const d = await ensureDB(); const tx = d.transaction(STORE, 'readwrite'); const store = tx.objectStore(STORE);
  const id = crypto.randomUUID(); store.add({ ...v, id });
  return new Promise<void>(res => { tx.oncomplete = () => res(); });
}

export async function getOfflineVisitors(): Promise<Visitor[]> {
  const d = await ensureDB(); const tx = d.transaction(STORE, 'readonly'); const store = tx.objectStore(STORE); const arr: Visitor[] = [];
  return new Promise((resolve) => {
    const curReq = store.openCursor();
    curReq.onsuccess = (e: any) => { const cursor = e.target.result; if (cursor) { arr.push(cursor.value); cursor.continue(); } else resolve(arr); };
  });
}

export async function clearOfflineVisitors() {
  const d = await ensureDB(); const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).clear();
  return new Promise<void>(res => { tx.oncomplete = () => res(); });
}
