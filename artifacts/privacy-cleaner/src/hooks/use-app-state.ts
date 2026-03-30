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
  type: "privacy" | "encoded" | "decoded" | "url_shortened" | "password_removed";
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

export type UrlHistoryEntry = {
  id: string;
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: number;
};

export function useUrlHistory() {
  const [urlHistory, setUrlHistory] = useLocalStorage<UrlHistoryEntry[]>("url_history", []);

  const addUrl = (originalUrl: string, customCode?: string) => {
    const shortCode = customCode || Math.random().toString(36).substring(2, 8);
    const newEntry: UrlHistoryEntry = {
      id: crypto.randomUUID(),
      shortCode,
      originalUrl,
      clicks: 0,
      createdAt: Date.now(),
    };
    setUrlHistory(prev => [newEntry, ...prev]);
    return newEntry;
  };

  const incrementClicks = (id: string) => {
    setUrlHistory(prev => prev.map(entry => entry.id === id ? { ...entry, clicks: entry.clicks + 1 } : entry));
  };

  const removeUrl = (id: string) => {
    setUrlHistory(prev => prev.filter(entry => entry.id !== id));
  };

  return { urlHistory, addUrl, incrementClicks, removeUrl };
}

export type Preferences = {
  removeEmails: boolean;
  removePhones: boolean;
  removeLinks: boolean;
  primaryColor?: string;
};

const defaultPreferences: Preferences = {
  removeEmails: true,
  removePhones: true,
  removeLinks: true,
  primaryColor: "234 89% 67%", // Default Indigo
};

export function usePreferences() {
  const [preferences, setPreferences] = useLocalStorage<Preferences>("user_preferences", defaultPreferences);
  
  // Apply primary color
  useEffect(() => {
    if (preferences.primaryColor) {
      document.documentElement.style.setProperty('--primary', preferences.primaryColor);
    }
  }, [preferences.primaryColor]);

  return [preferences, setPreferences] as const;
}
