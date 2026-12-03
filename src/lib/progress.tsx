"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { allExercises, type Lesson } from "@/content";
import { saveProgress } from "./api";
import { getActiveToken } from "./authSession";

const STORAGE_KEY = "ilcode-progress-v1";
const OWNER_KEY = "ilcode-progress-owner-v1";

type Solved = Record<string, true>;

type ProgressContextValue = {
  solved: Solved;
  solvedCount: number;
  totalCount: number;
  isSolved: (exerciseId: string) => boolean;
  markSolved: (exerciseId: string) => void;
  isLessonDone: (lesson: Lesson) => boolean;
  reset: () => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

const EMPTY: Solved = {};
let snapshot: Solved | null = null;
const listeners = new Set<() => void>();

function readStorage(): Solved {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const out: Solved = {};
    for (const key of Object.keys(parsed as Record<string, unknown>)) out[key] = true;
    return out;
  } catch {
    return {};
  }
}

function getSnapshot(): Solved {
  if (snapshot === null) snapshot = readStorage();
  return snapshot;
}

function getServerSnapshot(): Solved {
  return EMPTY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    snapshot = readStorage();
    listener();
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: Solved) {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota / private mode failures
  }
  listeners.forEach((listener) => listener());
}

let pushTimer: ReturnType<typeof setTimeout> | null = null;

function schedulePush(delay = 350) {
  if (!getActiveToken()) return;
  if (pushTimer) clearTimeout(pushTimer);

  pushTimer = setTimeout(() => {
    pushTimer = null;
    const token = getActiveToken();
    if (!token) return;
    void saveProgress(token, Object.keys(getSnapshot())).catch(() => {
      // backend unreachable: localStorage still holds the progress
    });
  }, delay);
}

function readOwner(): string | null {
  try {
    return window.localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

/** Which account the local progress belongs to. `null` means a guest. */
export function getProgressOwner(): string | null {
  return readOwner();
}

export function setProgressOwner(username: string) {
  try {
    window.localStorage.setItem(OWNER_KEY, username);
  } catch {
    // ignore
  }
}

/** Replaces local progress with the account's canonical set, after a login. */
export function adoptProgressForLogin(ids: string[], username: string) {
  const next: Solved = {};
  for (const id of ids) next[id] = true;

  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.localStorage.setItem(OWNER_KEY, username);
  } catch {
    // ignore
  }
  listeners.forEach((listener) => listener());
}

export function getSolvedIds(): string[] {
  return Object.keys(getSnapshot());
}

/** Pushes the current progress to the account and waits for the result. */
export async function flushProgress(): Promise<boolean> {
  const token = getActiveToken();
  if (!token) return false;

  try {
    await saveProgress(token, getSolvedIds());
    return true;
  } catch {
    return false;
  }
}

/** Drops local progress without touching the account. Used on logout. */
export function clearLocalProgress() {
  snapshot = {};
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(OWNER_KEY);
  } catch {
    // ignore
  }
  listeners.forEach((listener) => listener());
}

/** Merges progress pulled from the backend with what this browser already has. */
export function mergeRemoteSolved(ids: string[]) {
  const current = getSnapshot();
  const next: Solved = { ...current };
  let changed = false;

  for (const id of ids) {
    if (!next[id]) {
      next[id] = true;
      changed = true;
    }
  }

  if (changed) commit(next);
  schedulePush(0);
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const solved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const markSolved = useCallback((exerciseId: string) => {
    if (getSnapshot()[exerciseId]) return;
    commit({ ...getSnapshot(), [exerciseId]: true });
    schedulePush();
  }, []);

  const reset = useCallback(() => {
    snapshot = {};
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    listeners.forEach((listener) => listener());
    schedulePush();
  }, []);

  const value = useMemo<ProgressContextValue>(() => {
    const solvedCount = allExercises.filter((exercise) => solved[exercise.id]).length;
    return {
      solved,
      solvedCount,
      totalCount: allExercises.length,
      isSolved: (exerciseId) => Boolean(solved[exerciseId]),
      markSolved,
      isLessonDone: (lesson) =>
        lesson.exercises.length > 0 &&
        lesson.exercises.every((exercise) => Boolean(solved[exercise.id])),
      reset,
    };
  }, [solved, markSolved, reset]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used inside ProgressProvider");
  return context;
}
