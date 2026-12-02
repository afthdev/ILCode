const STORAGE_KEY = "ilcode-auth-v1";

export type Session = { token: string; username: string; storage?: string };

let snapshot: Session | null = null;
let loaded = false;
let activeToken: string | null = null;
const listeners = new Set<() => void>();
const EMPTY: Session | null = null;

function read(): Session | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as Session).token === "string" &&
      typeof (parsed as Session).username === "string"
    ) {
      return {
        token: (parsed as Session).token,
        username: (parsed as Session).username,
        storage:
          typeof (parsed as Session).storage === "string"
            ? (parsed as Session).storage
            : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getSnapshot(): Session | null {
  if (!loaded) {
    loaded = true;
    snapshot = read();
  }
  return snapshot;
}

function getServerSnapshot(): Session | null {
  return EMPTY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    snapshot = read();
    loaded = true;
    activeToken = snapshot?.token ?? null;
    listener();
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(next: Session | null) {
  snapshot = next;
  loaded = true;
  activeToken = next?.token ?? null;

  try {
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore quota / private mode failures; the session stays in memory
  }

  listeners.forEach((listener) => listener());
}

function storeSession(next: Session) {
  write(next);
}

function clearSession() {
  write(null);
}

/** Token used by the progress store when pushing to the backend. */
export function setActiveToken(token: string | null) {
  activeToken = token;
}

export function getActiveToken(): string | null {
  return activeToken;
}

export const sessionStore = { getSnapshot, getServerSnapshot, subscribe };
export { storeSession, clearSession };
