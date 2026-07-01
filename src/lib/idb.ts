/**
 * IndexedDB wrapper for RetroPad
 *
 * Stores:
 *  - roms          → arquivos de ROM (ArrayBuffer) + metadados
 *  - saveStates    → save states por romId + slot
 *  - settings      → configurações (keymap, lastSystem, etc.)
 *
 * Tudo roda no cliente. Nada é enviado para servidor.
 */

const DB_NAME = 'retropad';
const DB_VERSION = 1;

export interface RomRecord {
  id: string;            // uuid
  name: string;          // nome do arquivo
  title: string;         // título limpo (sem extensão)
  system: SystemId;      // sistema (nes, snes, etc.)
  size: number;          // bytes
  addedAt: number;       // timestamp
  lastPlayedAt?: number;
  coverUrl?: string;     // boxart (opcional, via IGDB)
  playCount: number;
  data: ArrayBuffer;     // ROM bytes
}

export interface SaveStateRecord {
  id: string;            // `${romId}_${slot}`
  romId: string;
  slot: number;          // 1-9
  savedAt: number;
  thumbnail?: string;    // dataURL do frame atual
  state: ArrayBuffer;    // bytes do save state
}

export interface SettingRecord {
  key: string;
  value: unknown;
}

let dbInstance: IDBDatabase | null = null;

export function openDB(): Promise<IDBDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      dbInstance = req.result;
      resolve(dbInstance);
    };
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('roms')) {
        const romStore = db.createObjectStore('roms', { keyPath: 'id' });
        romStore.createIndex('system', 'system', { unique: false });
        romStore.createIndex('lastPlayedAt', 'lastPlayedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains('saveStates')) {
        const ssStore = db.createObjectStore('saveStates', { keyPath: 'id' });
        ssStore.createIndex('romId', 'romId', { unique: false });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
  });
}

/* ----------------------------------------------------------------
   ROMs
   ---------------------------------------------------------------- */

export async function putRom(rom: RomRecord): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('roms', 'readwrite');
    tx.objectStore('roms').put(rom);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllRoms(): Promise<RomRecord[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('roms', 'readonly');
    const req = tx.objectStore('roms').getAll();
    req.onsuccess = () => resolve(req.result as RomRecord[]);
    req.onerror = () => reject(req.error);
  });
}

export async function getRom(id: string): Promise<RomRecord | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('roms', 'readonly');
    const req = tx.objectStore('roms').get(id);
    req.onsuccess = () => resolve((req.result as RomRecord) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteRom(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['roms', 'saveStates'], 'readwrite');
    tx.objectStore('roms').delete(id);
    // Apaga todos save states vinculados
    const idx = tx.objectStore('saveStates').index('romId');
    idx.openCursor(IDBKeyRange.only(id)).onsuccess = (e) => {
      const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function touchRom(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('roms', 'readwrite');
    const store = tx.objectStore('roms');
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const rom = getReq.result as RomRecord | undefined;
      if (rom) {
        rom.lastPlayedAt = Date.now();
        rom.playCount = (rom.playCount || 0) + 1;
        store.put(rom);
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ----------------------------------------------------------------
   Save States
   ---------------------------------------------------------------- */

export async function putSaveState(s: SaveStateRecord): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('saveStates', 'readwrite');
    tx.objectStore('saveStates').put(s);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSaveStatesForRom(romId: string): Promise<SaveStateRecord[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('saveStates', 'readonly');
    const idx = tx.objectStore('saveStates').index('romId');
    const req = idx.getAll(IDBKeyRange.only(romId));
    req.onsuccess = () => resolve(req.result as SaveStateRecord[]);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSaveState(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('saveStates', 'readwrite');
    tx.objectStore('saveStates').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ----------------------------------------------------------------
   Settings
   ---------------------------------------------------------------- */

export async function getSetting<T>(key: string): Promise<T | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readonly');
    const req = tx.objectStore('settings').get(key);
    req.onsuccess = () => resolve(req.result ? (req.result as SettingRecord).value as T : null);
    req.onerror = () => reject(req.error);
  });
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put({ key, value });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ----------------------------------------------------------------
   Helpers
   ---------------------------------------------------------------- */

export function genId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Estima tamanho usado pelo banco (aproximação) */
export async function estimateStorage(): Promise<{ usage: number; quota: number } | null> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    return { usage: est.usage || 0, quota: est.quota || 0 };
  }
  return null;
}
