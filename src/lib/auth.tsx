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
import { mergeRemoteSolved } from "./progress";

type AuthValue = {
  user: { username: string } | null;
  storage: string | null;
  isLoginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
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
    let cancelled = false;

    fetchProgress(session.token)
      .then(({ solved, storage }) => {
        if (cancelled) return;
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
    storeSession({
      token: result.token,
      username: result.user.username,
      storage: result.storage,
    });
    mergeRemoteSolved(result.solved);
    setLoginOpen(false);
  }, []);

  const logout = useCallback(() => {
    clearSession();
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
