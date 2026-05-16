import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import i18n from "@/i18n";
import { api, type ApiUser } from "@/lib/api";

interface AppContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  favorites: Set<number>;
  toggleFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
  user: ApiUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: string, partnerData?: Record<string, string>) => Promise<void>;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("dztour_dark") === "true");
  const [language, setLanguageState] = useState(() => localStorage.getItem("dztour_lang") || "en");
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [user, setUser] = useState<ApiUser | null>(() => {
    try {
      const s = localStorage.getItem("dztour_user");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("dztour_token"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("dztour_dark", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    localStorage.setItem("dztour_lang", language);
    i18n.changeLanguage(language);
  }, [language]);

  useEffect(() => {
    if (token) {
      api.auth.me().then((u) => {
        setUser(u);
        localStorage.setItem("dztour_user", JSON.stringify(u));
      }).catch(() => {
        logout();
      });
    }
  }, [token]);

  const toggleDarkMode = () => setDarkMode((d) => !d);
  const setLanguage = (lang: string) => setLanguageState(lang);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        if (token) api.favorites.remove(id).catch(() => {});
      } else {
        next.add(id);
        if (token) api.favorites.add(id).catch(() => {});
      }
      return next;
    });
  }, [token]);

  const isFavorite = useCallback((id: number) => favorites.has(id), [favorites]);

  const login = async (email: string, password: string) => {
    const data = await api.auth.login(email, password);
    localStorage.setItem("dztour_token", data.token);
    localStorage.setItem("dztour_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    if (data.token) {
      api.favorites.list().then((favs) => {
        setFavorites(new Set(favs.map((f) => f.listingId)));
      }).catch(() => {});
    }
  };

  const register = async (name: string, email: string, password: string, role = "user", partnerData?: Record<string, string>) => {
    const data = await api.auth.register(name, email, password, role, partnerData);
    localStorage.setItem("dztour_token", data.token);
    localStorage.setItem("dztour_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("dztour_token");
    localStorage.removeItem("dztour_user");
    setToken(null);
    setUser(null);
    setFavorites(new Set());
  };

  return (
    <AppContext.Provider
      value={{ darkMode, toggleDarkMode, language, setLanguage, favorites, toggleFavorite, isFavorite, user, token, login, register, logout }}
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
