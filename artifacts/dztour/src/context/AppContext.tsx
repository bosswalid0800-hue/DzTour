import React, { createContext, useContext, useEffect, useState } from "react";
import i18n from "@/i18n";

interface User {
  name: string;
  email: string;
}

interface AppContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("dztour_dark") === "true";
  });

  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem("dztour_lang") || "en";
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("dztour_favorites") || "[]");
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem("dztour_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("dztour_dark", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    localStorage.setItem("dztour_lang", language);
    i18n.changeLanguage(language);
  }, [language]);

  const toggleDarkMode = () => setDarkMode((d) => !d);

  const setLanguage = (lang: string) => setLanguageState(lang);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      localStorage.setItem("dztour_favorites", JSON.stringify(next));
      return next;
    });
  };

  const isFavorite = (id: string) => favorites.includes(id);

  const login = (u: User) => {
    setUser(u);
    localStorage.setItem("dztour_user", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("dztour_user");
  };

  return (
    <AppContext.Provider
      value={{ darkMode, toggleDarkMode, language, setLanguage, favorites, toggleFavorite, isFavorite, user, login, logout }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
