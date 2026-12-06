"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "ilcode-theme-v1";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

let prefSnapshot: ThemePreference | null = null;
const prefListeners = new Set<() => void>();

function readPreference(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isThemePreference(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

function getPrefSnapshot(): ThemePreference {
  if (prefSnapshot === null) prefSnapshot = readPreference();
  return prefSnapshot;
}

function getPrefServerSnapshot(): ThemePreference {
  return "system";
}

function subscribePref(listener: () => void) {
  prefListeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    prefSnapshot = readPreference();
    listener();
  };

  window.addEventListener("storage", onStorage);
  return () => {
    prefListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSystemSnapshot(): ResolvedTheme {
  try {
    return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

function getSystemServerSnapshot(): ResolvedTheme {
  return "light";
}

function subscribeSystem(listener: () => void) {
  try {
    const media = window.matchMedia(DARK_QUERY);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  } catch {
    return () => {};
  }
}

function applyThemeToDom(preference: ThemePreference, resolved: ResolvedTheme) {
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.setAttribute("data-theme-preference", preference);
}

function writePreference(next: ThemePreference) {
  prefSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore quota / private mode failures; preference still updates in memory.
  }
  const resolved: ResolvedTheme =
    next === "system" ? getSystemSnapshot() : next;
  applyThemeToDom(next, resolved);
  prefListeners.forEach((listener) => listener());
}

type ThemeContextValue = {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  systemTheme: ResolvedTheme;
  setTheme: (next: ThemePreference) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribePref,
    getPrefSnapshot,
    getPrefServerSnapshot,
  );
  const systemTheme = useSyncExternalStore(
    subscribeSystem,
    getSystemSnapshot,
    getSystemServerSnapshot,
  );

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? systemTheme : theme;

  // Re-apply before paint on mount (handles React Strict Mode dev remounts) and on changes.
  useLayoutEffect(() => {
    applyThemeToDom(theme, resolvedTheme);
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((next: ThemePreference) => {
    if (!isThemePreference(next)) return;
    writePreference(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentResolved: ResolvedTheme =
      getPrefSnapshot() === "system"
        ? getSystemSnapshot()
        : (getPrefSnapshot() as ResolvedTheme);
    writePreference(currentResolved === "dark" ? "light" : "dark");
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      systemTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, systemTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
