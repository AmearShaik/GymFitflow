"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";

type ThemeMode = "dark" | "light";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "warning";
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  showToast: (toast: Omit<ToastItem, "id">) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const THEME_KEY = "fitflow-theme";
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  return () => themeListeners.delete(callback);
}

function getClientTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const val = window.localStorage.getItem(THEME_KEY);
  return val === "light" ? "light" : "dark";
}

function getServerTheme(): ThemeMode {
  return "dark";
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_KEY, mode);
      themeListeners.forEach((fn) => fn());
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(getClientTheme() === "dark" ? "light" : "dark");
  }, [setTheme]);

  const showToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <AppContext.Provider value={{ theme, toggleTheme, setTheme, showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3.5 shadow-2xl backdrop-blur-md transition-all"
          >
            {toast.variant === "warning" ? (
              <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--status-warning)] mt-0.5" />
            ) : toast.variant === "info" ? (
              <Info className="h-5 w-5 shrink-0 text-[var(--status-info)] mt-0.5" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-success)] mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--text-main)]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-1 text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
