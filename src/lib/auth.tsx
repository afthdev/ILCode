"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { ApiError, fetchProgress, login as apiLogin } from "./api";
import {
  clearSession,
  sessionStore,
  setActiveToken,
  storeSession,
} from "./authSession";
import {
  adoptProgressForLogin,
  clearLocalProgress,
  flushProgress,
  getProgressOwner,
  getSolvedIds,
  mergeRemoteSolved,
  setProgressOwner,
} from "./progress";

type AuthValue = {
  user: { username: string } | null;
  storage: string | null;
  isLoginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getSnapshot,
    sessionStore.getServerSnapshot,
  );
  const [isLoginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (!session) {
      setActiveToken(null);
      return;
    }

    setActiveToken(session.token);

    const owner = getProgressOwner();
    if (owner && owner !== session.username) {
      // Left-over progress from another account must never leak into this one.
      clearLocalProgress();
    }

    let cancelled = false;

    fetchProgress(session.token)
      .then(({ solved, storage }) => {
        if (cancelled) return;
        setProgressOwner(session.username);
        mergeRemoteSolved(solved);
        if (storage && storage !== session.storage) {
          storeSession({ ...session, storage });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) clearSession();
      });

    return () => {
      cancelled = true;
    };
  }, [session]);

  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await apiLogin(username, password);
    const account = result.user.username;

    // Guest progress (or this same account's cache) is merged into the
    // account. Progress owned by another account is ignored.
    const owner = getProgressOwner();
    const local = owner && owner !== account ? [] : getSolvedIds();
    const merged = [...new Set([...local, ...result.solved])];

    setActiveToken(result.token);
    storeSession({
      token: result.token,
      username: account,
      storage: result.storage,
    });
    adoptProgressForLogin(merged, account);

    // Push the merged set before the dialog closes; later solves are debounced.
    await flushProgress();
    setLoginOpen(false);
  }, []);

  const logout = useCallback(async () => {
    // Sync this session's progress to the account before dropping it locally.
    await flushProgress();
    clearSession();
    clearLocalProgress();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session ? { username: session.username } : null,
        storage: session?.storage ?? null,
        isLoginOpen,
        openLogin,
        closeLogin,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
