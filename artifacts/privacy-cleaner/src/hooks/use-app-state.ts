import { useLocalStorage } from "./use-local-storage";
import { useEffect } from "react";

export type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useLocalStorage<Theme>("theme_mode", "dark"); // Default to dark for neon vibe

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme]);

  return { theme, setTheme };
}

export type HistoryEntry = {
  id: string;
  type: "privacy" | "encoded" | "decoded";
  timestamp: number;
  inputPreview: string;
  outputPreview: string;
  meta?: any;
};

export function useHistory() {
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>("app_history", []);

  const addEntry = (entry: Omit<HistoryEntry, "id" | "timestamp">) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setHistory((prev) => [newEntry, ...prev].slice(0, 100)); // Keep last 100
  };

  const removeEntry = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return { history, addEntry, removeEntry, clearHistory };
}

export type Preferences = {
  removeEmails: boolean;
  removePhones: boolean;
  removeLinks: boolean;
};

const defaultPreferences: Preferences = {
  removeEmails: true,
  removePhones: true,
  removeLinks: true,
};

export function usePreferences() {
  return useLocalStorage<Preferences>("user_preferences", defaultPreferences);
}
