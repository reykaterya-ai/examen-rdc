import type { AppSettings, CourseSubject, ExamAttempt, Question } from '../types/exetat';

const DB_NAME = 'exetat-rdc-offline-v1';
const DB_VERSION = 1;
const STORE_KV = 'kv';

export interface OfflinePackState {
  courses: Record<string, CourseSubject>;
  questions: Question[];
  settings: AppSettings | null;
  pendingAttempts: Omit<ExamAttempt, 'id' | 'userId' | 'completedAt'>[];
  localAttempts: ExamAttempt[];
  downloadedAt: string | null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function kvGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDb();
    return await new Promise<T>((resolve) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    return fallback;
  }
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op in restricted browser contexts
  }
}

const DEFAULT_OFFLINE_STATE: OfflinePackState = {
  courses: {},
  questions: [],
  settings: null,
  pendingAttempts: [],
  localAttempts: [],
  downloadedAt: null,
};

export async function loadOfflineState(): Promise<OfflinePackState> {
  return kvGet<OfflinePackState>('pack', DEFAULT_OFFLINE_STATE);
}

export async function saveCourseOffline(
  course: CourseSubject,
  relatedQuestions: Question[],
  settings: AppSettings
): Promise<OfflinePackState> {
  const current = await loadOfflineState();
  const nextCourses = { ...current.courses, [course.id]: course };
  const qMap = new Map<string, Question>();
  for (const q of current.questions) qMap.set(q.id, q);
  for (const q of relatedQuestions) qMap.set(q.id, q);

  const next: OfflinePackState = {
    ...current,
    courses: nextCourses,
    questions: Array.from(qMap.values()),
    settings,
    downloadedAt: new Date().toISOString(),
  };
  await kvSet('pack', next);
  return next;
}

export async function saveAllOffline(
  courses: CourseSubject[],
  questions: Question[],
  settings: AppSettings
): Promise<OfflinePackState> {
  const current = await loadOfflineState();
  const nextCourses: Record<string, CourseSubject> = {};
  for (const c of courses) {
    nextCourses[c.id] = c;
  }
  const next: OfflinePackState = {
    ...current,
    courses: nextCourses,
    questions,
    settings,
    downloadedAt: new Date().toISOString(),
  };
  await kvSet('pack', next);
  return next;
}

export async function removeCourseOffline(courseId: string): Promise<OfflinePackState> {
  const current = await loadOfflineState();
  const nextCourses = { ...current.courses };
  delete nextCourses[courseId];
  const nextQuestions = current.questions.filter((q) => q.subjectId !== courseId);
  const next: OfflinePackState = {
    ...current,
    courses: nextCourses,
    questions: nextQuestions,
  };
  await kvSet('pack', next);
  return next;
}

export async function clearOfflinePack(): Promise<OfflinePackState> {
  const current = await loadOfflineState();
  const next: OfflinePackState = {
    ...DEFAULT_OFFLINE_STATE,
    localAttempts: current.localAttempts,
    pendingAttempts: current.pendingAttempts,
  };
  await kvSet('pack', next);
  return next;
}

export async function queueLocalAttempt(
  attemptInput: Omit<ExamAttempt, 'id' | 'userId' | 'completedAt'>,
  isQueuedForServerSync: boolean
): Promise<OfflinePackState> {
  const current = await loadOfflineState();
  const localAttempt: ExamAttempt = {
    ...attemptInput,
    id: `local-${Date.now()}`,
    userId: 'local',
    completedAt: new Date().toISOString(),
  };
  const next: OfflinePackState = {
    ...current,
    localAttempts: [localAttempt, ...current.localAttempts].slice(0, 50),
    pendingAttempts: isQueuedForServerSync
      ? [...current.pendingAttempts, attemptInput]
      : current.pendingAttempts,
  };
  await kvSet('pack', next);
  return next;
}

export async function clearPendingAttempts(): Promise<OfflinePackState> {
  const current = await loadOfflineState();
  const next: OfflinePackState = {
    ...current,
    pendingAttempts: [],
  };
  await kvSet('pack', next);
  return next;
}

export function estimateOfflineSizeKb(state: OfflinePackState): number {
  try {
    const bytes = new Blob([
      JSON.stringify({ courses: state.courses, questions: state.questions }),
    ]).size;
    return Math.max(1, Math.round(bytes / 1024));
  } catch {
    return Object.keys(state.courses).length * 36;
  }
}
