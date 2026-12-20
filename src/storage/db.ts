import type { AttemptRecord, DraftState, ReviewQueueItem } from '../core/types';

const DB_NAME = 'bric-karar-lab-db';
const DB_VERSION = 2;
const DRAFTS_STORE = 'drafts';
const ATTEMPTS_STORE = 'attempts';
const REVIEW_STORE = 'reviewQueue';

const LS_DRAFTS_KEY = 'bric_karar_lab_drafts_v1';
const LS_ATTEMPTS_KEY = 'bric_karar_lab_attempts_v1';
const LS_REVIEW_KEY = 'bric_karar_lab_review_v2';

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DRAFTS_STORE)) {
        db.createObjectStore(DRAFTS_STORE, { keyPath: 'puzzleKey' });
      }
      if (!db.objectStoreNames.contains(ATTEMPTS_STORE)) {
        db.createObjectStore(ATTEMPTS_STORE, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(REVIEW_STORE)) {
        db.createObjectStore(REVIEW_STORE, { keyPath: 'puzzleKey' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB açılamadı'));
  });
}

function readLsMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function writeLsMap<T>(key: string, map: Record<string, T>): void {
  try {
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

function readLsAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(LS_ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLsAttempts(list: AttemptRecord[]): void {
  try {
    localStorage.setItem(LS_ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota errors
  }
}

export async function loadDraft(puzzleKey: string): Promise<DraftState | null> {
  if (!hasIndexedDb()) {
    return readLsMap<DraftState>(LS_DRAFTS_KEY)[puzzleKey] ?? null;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readonly');
    const req = tx.objectStore(DRAFTS_STORE).get(puzzleKey);
    req.onsuccess = () => resolve((req.result as DraftState | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Taslak okunamadı'));
    tx.oncomplete = () => db.close();
  });
}

export async function listAllDrafts(): Promise<DraftState[]> {
  if (!hasIndexedDb()) {
    return Object.values(readLsMap<DraftState>(LS_DRAFTS_KEY));
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readonly');
    const req = tx.objectStore(DRAFTS_STORE).getAll();
    req.onsuccess = () => resolve((req.result as DraftState[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('Taslaklar okunamadı'));
    tx.oncomplete = () => db.close();
  });
}

export async function saveDraft(draft: DraftState): Promise<void> {
  if (!hasIndexedDb()) {
    const map = readLsMap<DraftState>(LS_DRAFTS_KEY);
    map[draft.puzzleKey] = draft;
    writeLsMap(LS_DRAFTS_KEY, map);
    return;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readwrite');
    tx.objectStore(DRAFTS_STORE).put(draft);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Taslak kaydedilemedi'));
    };
  });
}

export async function clearDraft(puzzleKey: string): Promise<void> {
  if (!hasIndexedDb()) {
    const map = readLsMap<DraftState>(LS_DRAFTS_KEY);
    delete map[puzzleKey];
    writeLsMap(LS_DRAFTS_KEY, map);
    return;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFTS_STORE, 'readwrite');
    tx.objectStore(DRAFTS_STORE).delete(puzzleKey);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Taslak silinemedi'));
    };
  });
}

export async function saveAttempt(attempt: Omit<AttemptRecord, 'id'>): Promise<number> {
  if (!hasIndexedDb()) {
    const list = readLsAttempts();
    const id = (list.reduce((max, item) => Math.max(max, item.id ?? 0), 0) || 0) + 1;
    list.push({ ...attempt, id });
    writeLsAttempts(list);
    return id;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    let insertedId = 0;
    const tx = db.transaction(ATTEMPTS_STORE, 'readwrite');
    const req = tx.objectStore(ATTEMPTS_STORE).add(attempt);
    req.onsuccess = () => {
      insertedId = Number(req.result);
    };
    tx.oncomplete = () => {
      db.close();
      resolve(insertedId);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Deneme kaydedilemedi'));
    };
  });
}

export async function listAttempts(puzzleKey?: string): Promise<AttemptRecord[]> {
  if (!hasIndexedDb()) {
    const list = readLsAttempts();
    return puzzleKey ? list.filter((a) => a.puzzleKey === puzzleKey) : list;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTEMPTS_STORE, 'readonly');
    const req = tx.objectStore(ATTEMPTS_STORE).getAll();
    req.onsuccess = () => {
      const all = (req.result as AttemptRecord[]) ?? [];
      resolve(puzzleKey ? all.filter((a) => a.puzzleKey === puzzleKey) : all);
    };
    req.onerror = () => reject(req.error ?? new Error('Deneme geçmişi okunamadı'));
    tx.oncomplete = () => db.close();
  });
}

export async function upsertReviewItem(item: ReviewQueueItem): Promise<void> {
  if (!hasIndexedDb()) {
    const map = readLsMap<ReviewQueueItem>(LS_REVIEW_KEY);
    map[item.puzzleKey] = item;
    writeLsMap(LS_REVIEW_KEY, map);
    return;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REVIEW_STORE, 'readwrite');
    tx.objectStore(REVIEW_STORE).put(item);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Tekrar kuyruğu güncellenemedi'));
    };
  });
}

export async function removeReviewItem(puzzleKey: string): Promise<void> {
  if (!hasIndexedDb()) {
    const map = readLsMap<ReviewQueueItem>(LS_REVIEW_KEY);
    delete map[puzzleKey];
    writeLsMap(LS_REVIEW_KEY, map);
    return;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REVIEW_STORE, 'readwrite');
    tx.objectStore(REVIEW_STORE).delete(puzzleKey);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Tekrar kaydı silinemedi'));
    };
  });
}

export async function listReviewQueue(): Promise<ReviewQueueItem[]> {
  if (!hasIndexedDb()) {
    return Object.values(readLsMap<ReviewQueueItem>(LS_REVIEW_KEY));
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REVIEW_STORE, 'readonly');
    const req = tx.objectStore(REVIEW_STORE).getAll();
    req.onsuccess = () => {
      const items = (req.result as ReviewQueueItem[]) ?? [];
      resolve(items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    };
    req.onerror = () => reject(req.error ?? new Error('Tekrar kuyruğu okunamadı'));
    tx.oncomplete = () => db.close();
  });
}

export async function exportAllDataJson(): Promise<string> {
  const [drafts, attempts, reviewQueue] = await Promise.all([
    listAllDrafts(),
    listAttempts(),
    listReviewQueue(),
  ]);
  return JSON.stringify(
    {
      schemaVersion: DB_VERSION,
      exportedAt: new Date().toISOString(),
      drafts,
      attempts,
      reviewQueue,
    },
    null,
    2,
  );
}

export async function clearAllData(): Promise<void> {
  if (!hasIndexedDb()) {
    localStorage.removeItem(LS_DRAFTS_KEY);
    localStorage.removeItem(LS_ATTEMPTS_KEY);
    localStorage.removeItem(LS_REVIEW_KEY);
    return;
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([DRAFTS_STORE, ATTEMPTS_STORE, REVIEW_STORE], 'readwrite');
    tx.objectStore(DRAFTS_STORE).clear();
    tx.objectStore(ATTEMPTS_STORE).clear();
    tx.objectStore(REVIEW_STORE).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Yerel veriler silinemedi'));
    };
  });
}
