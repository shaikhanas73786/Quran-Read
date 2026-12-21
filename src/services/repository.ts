import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BASE_PEOPLE,
  DEFAULT_DEDICATION_TEXT,
  MAX_RUKU_COUNT,
  MIN_RUKU_COUNT,
  TOTAL_PAARE,
} from '../config/app';
import type { PersonConfig, ProgressDoc } from '../types';
import { computeFractionFromRuku, getISTDateString, normalizeFraction } from '../utils/cycle';
import { getDb, isFirebaseConfigured } from './firebase';

const LOCAL_STORE_KEY = 'quran_read_local_db_v1';
const CHANNEL_NAME = 'quran_read_local_sync';

interface LocalDbState {
  startDate: string;
  dedicationText: string;
  rukuCounts: Record<number, number | null>;
  progress: Record<string, ProgressDoc>; // key: `${cycle}_${paara}`
}

type LocalListener = (state: LocalDbState) => void;
const localListeners = new Set<LocalListener>();
let broadcastChannel: BroadcastChannel | null = null;

function getDefaultLocalState(): LocalDbState {
  const rukuCounts: Record<number, number | null> = {};
  for (let i = 1; i <= TOTAL_PAARE; i++) {
    rukuCounts[i] = null;
  }
  return {
    startDate: getISTDateString(),
    dedicationText: DEFAULT_DEDICATION_TEXT,
    rukuCounts,
    progress: {},
  };
}

function readLocalState(): LocalDbState {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) {
      const initial = getDefaultLocalState();
      localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LocalDbState>;
    const defaults = getDefaultLocalState();
    return {
      startDate: typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)
        ? parsed.startDate
        : defaults.startDate,
      dedicationText: typeof parsed.dedicationText === 'string' ? parsed.dedicationText : defaults.dedicationText,
      rukuCounts: { ...defaults.rukuCounts, ...(parsed.rukuCounts ?? {}) },
      progress: parsed.progress ?? {},
    };
  } catch {
    return getDefaultLocalState();
  }
}

function writeLocalState(next: LocalDbState): void {
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  for (const listener of localListeners) {
    listener(next);
  }
  try {
    if (!broadcastChannel && typeof BroadcastChannel !== 'undefined') {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
    }
    broadcastChannel?.postMessage({ type: 'sync', at: Date.now() });
  } catch {
    // Ignore
  }
}

function subscribeLocal(listener: LocalListener): Unsubscribe {
  localListeners.add(listener);
  listener(readLocalState());

  if (typeof BroadcastChannel !== 'undefined') {
    if (!broadcastChannel) {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
    }
    const onChannel = () => listener(readLocalState());
    broadcastChannel.addEventListener('message', onChannel);

    const onStorage = (e: StorageEvent) => {
      if (e.key === LOCAL_STORE_KEY) listener(readLocalState());
    };
    window.addEventListener('storage', onStorage);

    return () => {
      localListeners.delete(listener);
      broadcastChannel?.removeEventListener('message', onChannel);
      window.removeEventListener('storage', onStorage);
    };
  }

  return () => {
    localListeners.delete(listener);
  };
}

export const usingDemoMode = !isFirebaseConfigured;

/**
 * Ensures config/cycle exists in Firestore inside a transaction (written only once).
 * Returns the startDate (YYYY-MM-DD in IST).
 */
export async function ensureCycleStartDate(): Promise<string> {
  const db = getDb();
  const todayIST = getISTDateString();

  if (!db) {
    const state = readLocalState();
    return state.startDate || todayIST;
  }

  const ref = doc(db, 'config', 'cycle');
  const startDate = await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists()) {
      const existing = snap.data()?.startDate;
      if (typeof existing === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(existing)) {
        return existing;
      }
    }
    tx.set(ref, { startDate: todayIST });
    return todayIST;
  });
  return startDate;
}

export function subscribeCycleConfig(
  onData: (startDate: string) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    return subscribeLocal((s) => onData(s.startDate));
  }
  const ref = doc(db, 'config', 'cycle');
  return onSnapshot(
    ref,
    (snap) => {
      const existing = snap.data()?.startDate;
      if (typeof existing === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(existing)) {
        onData(existing);
      } else {
        // Initialize safely via transaction if missing
        ensureCycleStartDate()
          .then(onData)
          .catch((e) => onError?.(e instanceof Error ? e : new Error(String(e))));
      }
    },
    (err) => onError?.(err),
  );
}

export function subscribeAppConfig(
  onData: (dedicationText: string) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    return subscribeLocal((s) => onData(s.dedicationText));
  }
  const ref = doc(db, 'config', 'app');
  return onSnapshot(
    ref,
    (snap) => {
      const txt = snap.data()?.dedicationText;
      onData(typeof txt === 'string' ? txt.trim() : DEFAULT_DEDICATION_TEXT);
    },
    (err) => onError?.(err),
  );
}

export function subscribePeople(
  onData: (people: readonly PersonConfig[]) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    onData(BASE_PEOPLE);
    return () => {};
  }
  const ref = collection(db, 'people');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.empty) {
        onData(BASE_PEOPLE);
        return;
      }
      const list: PersonConfig[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (
          typeof d.name === 'string' &&
          typeof d.order === 'number' &&
          typeof d.paaraCount === 'number' &&
          Array.isArray(d.basePara)
        ) {
          list.push({
            id: docSnap.id,
            name: d.name,
            order: d.order,
            paaraCount: d.paaraCount,
            basePara: d.basePara.map(Number),
          });
        }
      });
      if (list.length === BASE_PEOPLE.length) {
        list.sort((a, b) => a.order - b.order);
        onData(list);
      } else {
        onData(BASE_PEOPLE);
      }
    },
    () => {
      // Fallback gracefully to bundled BASE_PEOPLE
      onData(BASE_PEOPLE);
    },
  );
}

export function subscribeParas(
  onData: (rukuCounts: Record<number, number | null>) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    return subscribeLocal((s) => onData({ ...s.rukuCounts }));
  }
  const ref = collection(db, 'paras');
  return onSnapshot(
    ref,
    (snap) => {
      const next: Record<number, number | null> = {};
      for (let i = 1; i <= TOTAL_PAARE; i++) next[i] = null;
      snap.forEach((docSnap) => {
        const paara = Number(docSnap.id);
        if (paara >= 1 && paara <= TOTAL_PAARE) {
          const val = docSnap.data()?.rukuCount;
          next[paara] = typeof val === 'number' && Number.isInteger(val) ? val : null;
        }
      });
      onData(next);
    },
    (err) => onError?.(err),
  );
}

export function subscribeAllProgress(
  onData: (progressMap: Record<string, ProgressDoc>) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    return subscribeLocal((s) => onData({ ...s.progress }));
  }
  const ref = collection(db, 'progress');
  return onSnapshot(
    ref,
    (snap) => {
      const next: Record<string, ProgressDoc> = {};
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const cycle = Number(d.cycle);
        const paara = Number(d.paara);
        const fraction = normalizeFraction(Number(d.fraction));
        const doneRuku =
          d.doneRuku === null || d.doneRuku === undefined
            ? null
            : Math.round(Number(d.doneRuku));
        const updatedAtRaw = d.updatedAt as Timestamp | undefined;
        if (Number.isInteger(cycle) && cycle >= 1 && Number.isInteger(paara) && paara >= 1 && paara <= TOTAL_PAARE) {
          next[`${cycle}_${paara}`] = {
            cycle,
            paara,
            fraction,
            doneRuku: doneRuku !== null && Number.isInteger(doneRuku) ? doneRuku : null,
            updatedAt: updatedAtRaw?.toMillis ? updatedAtRaw.toMillis() : null,
          };
        }
      });
      onData(next);
    },
    (err) => onError?.(err),
  );
}

export function subscribeCycleProgress(
  cycle: number,
  onData: (progressMap: Record<string, ProgressDoc>) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    return subscribeLocal((s) => {
      const filtered: Record<string, ProgressDoc> = {};
      for (const [k, v] of Object.entries(s.progress)) {
        if (v.cycle === cycle) filtered[k] = v;
      }
      onData(filtered);
    });
  }
  const q = query(collection(db, 'progress'), where('cycle', '==', cycle));
  return onSnapshot(
    q,
    (snap) => {
      const next: Record<string, ProgressDoc> = {};
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const paara = Number(d.paara);
        if (Number.isInteger(paara) && paara >= 1 && paara <= TOTAL_PAARE) {
          next[docSnap.id] = {
            cycle,
            paara,
            fraction: normalizeFraction(Number(d.fraction)),
            doneRuku: typeof d.doneRuku === 'number' ? Math.round(d.doneRuku) : null,
            updatedAt: (d.updatedAt as Timestamp | undefined)?.toMillis?.() ?? null,
          };
        }
      });
      onData(next);
    },
    (err) => onError?.(err),
  );
}

export async function saveProgressDoc(
  cycle: number,
  paara: number,
  fraction: number,
  doneRuku: number | null,
): Promise<void> {
  const safeFraction = normalizeFraction(fraction);
  const safeDoneRuku = doneRuku === null ? null : Math.max(0, Math.min(MAX_RUKU_COUNT, Math.round(doneRuku)));
  const docId = `${cycle}_${paara}`;

  const db = getDb();
  if (!db) {
    const state = readLocalState();
    writeLocalState({
      ...state,
      progress: {
        ...state.progress,
        [docId]: {
          cycle,
          paara,
          fraction: safeFraction,
          doneRuku: safeDoneRuku,
          updatedAt: Date.now(),
        },
      },
    });
    return;
  }

  await setDoc(doc(db, 'progress', docId), {
    cycle,
    paara,
    fraction: safeFraction,
    doneRuku: safeDoneRuku,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Save rukuCount for a paara (1..60) and recalculate/clamp existing doneRuku progress docs.
 */
export async function saveParaRukuCount(
  paara: number,
  rukuCount: number,
  existingProgressForPaara: ProgressDoc[],
): Promise<void> {
  const safeCount = Math.round(rukuCount);
  if (safeCount < MIN_RUKU_COUNT || safeCount > MAX_RUKU_COUNT) {
    throw new Error(`Ruku count must be between ${MIN_RUKU_COUNT} and ${MAX_RUKU_COUNT}`);
  }

  const db = getDb();
  if (!db) {
    const state = readLocalState();
    const nextProgress = { ...state.progress };
    for (const entry of existingProgressForPaara) {
      if (entry.doneRuku !== null) {
        const clampedDone = Math.max(0, Math.min(safeCount, entry.doneRuku));
        const nextFrac = normalizeFraction(computeFractionFromRuku(clampedDone, safeCount));
        nextProgress[`${entry.cycle}_${entry.paara}`] = {
          ...entry,
          doneRuku: clampedDone,
          fraction: nextFrac,
          updatedAt: Date.now(),
        };
      }
    }
    writeLocalState({
      ...state,
      rukuCounts: {
        ...state.rukuCounts,
        [paara]: safeCount,
      },
      progress: nextProgress,
    });
    return;
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'paras', String(paara)), { rukuCount: safeCount });

  for (const entry of existingProgressForPaara) {
    if (entry.doneRuku !== null) {
      const clampedDone = Math.max(0, Math.min(safeCount, entry.doneRuku));
      const nextFrac = normalizeFraction(computeFractionFromRuku(clampedDone, safeCount));
      batch.set(doc(db, 'progress', `${entry.cycle}_${entry.paara}`), {
        cycle: entry.cycle,
        paara: entry.paara,
        doneRuku: clampedDone,
        fraction: nextFrac,
        updatedAt: serverTimestamp(),
      });
    }
  }

  await batch.commit();
}

/** Helper only used in demo mode to simulate jumping cycle days for testing */
export function setDemoStartDate(startDate: string): void {
  if (!usingDemoMode) return;
  const state = readLocalState();
  writeLocalState({
    ...state,
    startDate,
  });
}

export function resetDemoData(): void {
  if (!usingDemoMode) return;
  writeLocalState(getDefaultLocalState());
}
