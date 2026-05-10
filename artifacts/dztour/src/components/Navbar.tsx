import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark, UtensilsCrossed, Hotel, Compass, Car, Target,
  ShoppingBag, Map, Sun, Moon, Heart, ChevronDown,
  BookOpen, Building2, Settings, LogOut,
} from "lucide-react";

const LANGUAGES = [
  { code: "en", label: "EN", flag: "🇬🇧" },
  { code: "fr", label: "FR", flag: "🇫🇷" },
  { code: "ar", label: "عر", flag: "🇩🇿" },
];

const EXPLORE_LINKS = [
  { href: "/attractions", Icon: Landmark, descKey: "Historic sites & landmarks" },
  { href: "/hotels", Icon: Hotel, descKey: "Top-rated accommodations" },
  { href: "/restaurants", Icon: UtensilsCrossed, descKey: "Authentic Algerian cuisine" },
  { href: "/guides", Icon: Compass, descKey: "Licensed tourist guides" },
  { href: "/transport", Icon: Car, descKey: "Car rentals & taxis" },
  { href: "/activities", Icon: Target, descKey: "Tours & experiences" },
  { href: "/shops", Icon: ShoppingBag, descKey: "Local artisans & crafts" },
  { href: "/map", Icon: Map, descKey: "Interactive map view" },
];

const ICON_COLORS: Record<string, string> = {
  "/attractions": "text-amber-500",
  "/hotels": "text-blue-500",
  "/restaurants": "text-rose-500",
  "/guides": "text-emerald-500",
  "/transport": "text-teal-500",
  "/activities": "text-purple-500",
  "/shops": "text-pink-500",
  "/map": "text-indigo-500",
};

export default function Navbar() {
  const { t } = useTranslation();
  const { darkMode, toggleDarkMode, language, setLanguage, user, logout, favorites } = useApp();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const isHome = location === "/" || location === "";
  const transparent = isHome && !scrolled && !menuOpen;

  const isActive = (href: string) => href === "/" ? location === "/" : location.startsWith(href);
  const closeAll = () => { setMenuOpen(false); setLangOpen(false); setUserOpen(false); setExploreOpen(false); };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      transparent
        ? "bg-transparent border-b border-transparent"
        : "bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-gray-100/80 dark:border-gray-800/80 shadow-sm"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" onClick={closeAll} className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-md shadow-amber-200/50 dark:shadow-amber-900/30">
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
            </div>
            <div>
              <span className={`font-black text-lg tracking-tight leading-none transition-colors ${transparent ? "text-white" : "text-gray-900 dark:text-white"}`}>
                Dz<span className="text-amber-400">Tour</span>
              </span>
              <p className={`text-[9px] leading-none font-medium hidden sm:block transition-colors ${transparent ? "text-white/60" : "text-gray-400 dark:text-gray-500"}`}>Algeria Tourism</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-0.5">
            <Link
              href="/"
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                isActive("/")
                  ? transparent ? "text-amber-300" : "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                  : transparent ? "text-white/90 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              {t("nav.home")}
            </Link>

            {/* Explore Mega Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setExploreOpen(!exploreOpen); setLangOpen(false); setUserOpen(false); }}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                  exploreOpen
                    ? transparent ? "text-amber-300 bg-white/10" : "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                    : transparent ? "text-white/90 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {t("nav.explore")}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${exploreOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {exploreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full mt-2 start-0 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 p-3 w-80 z-50"
                  >
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 mb-2">Algeria</p>
                    <div className="grid grid-cols-2 gap-1">
                      {EXPLORE_LINKS.map((link) => {
                        const navKey = link.href.replace("/", "");
                        const LinkIcon = link.Icon;
                        const iconColor = ICON_COLORS[link.href] ?? "text-amber-500";
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={closeAll}
                            className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl transition-all group ${isActive(link.href) ? "bg-amber-50 dark:bg-amber-900/30" : "hover:bg-gray-50 dark:hover:bg-gray-700"}`}
                          >
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center mt-0.5 shrink-0 ${isActive(link.href) ? "bg-amber-100 dark:bg-amber-900/50" : "bg-gray-100 dark:bg-gray-700 group-hover:bg-amber-50 dark:group-hover:bg-amber-900/30"} transition-colors`}>
                              <LinkIcon className={`w-4 h-4 ${isActive(link.href) ? "text-amber-600" : iconColor}`} />
                            </div>
                            <div>
                              <p className={`text-xs font-bold ${isActive(link.href) ? "text-amber-600 dark:text-amber-400" : "text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400"} transition-colors`}>
                                {t(`nav.${navKey}`, t(`categories.${navKey}`, navKey))}
                              </p>
                              <p className="text-[10px] text-gray-400 leading-tight">{link.descKey}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 px-2">
                      <Link href="/join" onClick={closeAll} className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700">
                        <Building2 className="w-3.5 h-3.5" />
                        {t("nav.becomePartner")} →
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link href="/search" className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
              isActive("/search")
                ? transparent ? "text-amber-300" : "bg-amber-50 dark:bg-amber-900/30 text-amber-600"
                : transparent ? "text-white/90 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}>
              {t("nav.search")}
            </Link>
            <Link href="/map" className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
              isActive("/map")
                ? transparent ? "text-amber-300" : "bg-amber-50 dark:bg-amber-900/30 text-amber-600"
                : transparent ? "text-white/90 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}>
              {t("nav.map")}
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {/* Language */}
            <div className="relative">
              <button
                onClick={() => { setLangOpen(!langOpen); setExploreOpen(false); setUserOpen(false); setMenuOpen(false); }}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${transparent ? "text-white/90 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
              >
                <span>{LANGUAGES.find((l) => l.code === language)?.flag}</span>
                <span className="hidden sm:block text-xs">{LANGUAGES.find((l) => l.code === language)?.label}</span>
                <svg className={`w-3 h-3 transition-transform hidden sm:block ${langOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.95 }}
                    transition={{ duration: 0.12 }}
                    className="absolute top-full mt-1 end-0 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden w-28 z-50"
                  >
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors ${language === lang.code ? "text-amber-600 bg-amber-50 dark:bg-amber-900/30 font-bold" : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"}`}
                      >
                        <span className="text-base">{lang.flag}</span>
                        <span className="font-semibold">{lang.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark mode */}
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg transition-all ${transparent ? "text-white/80 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
              title="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Favorites */}
            <Link href="/favorites" className={`relative p-2 rounded-lg transition-all ${transparent ? "text-white/80 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"}`} title={t("nav.favorites")}>
              <Heart
                className="w-5 h-5"
                fill={favorites.size > 0 ? "#f59e0b" : "none"}
                stroke={favorites.size > 0 ? (transparent ? "white" : "#f59e0b") : "currentColor"}
                strokeWidth={2}
              />
              {favorites.size > 0 && (
                <span className="absolute -top-0.5 -end-0.5 w-4 h-4 bg-amber-500 rounded-full text-white text-[9px] flex items-center justify-center font-black">
                  {favorites.size}
                </span>
              )}
            </Link>

            {/* Partner CTA (desktop) */}
            <Link href="/join" className={`hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              transparent
                ? "bg-white/15 hover:bg-white/25 text-white border border-white/30"
                : "bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
            }`}>
              <Building2 className="w-3.5 h-3.5" />
              {t("nav.partner")}
            </Link>

            {/* Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => { setUserOpen(!userOpen); setExploreOpen(false); setLangOpen(false); setMenuOpen(false); }}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-black shadow-sm">
                    {user.name[0].toUpperCase()}
                  </div>
                  <svg className={`w-3 h-3 text-gray-400 transition-transform hidden sm:block ${userOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <AnimatePresence>
                  {userOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute top-full mt-1 end-0 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden w-48 z-50"
                    >
                      <div className="px-4 py-3 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-b border-gray-100 dark:border-gray-700">
                        <p className="text-sm font-black text-gray-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-xs text-amber-600 dark:text-amber-400 capitalize font-semibold">{user.role}</p>
                      </div>
                      <div className="py-1">
                        {[
                          { href: "/bookings", Icon: BookOpen, label: t("nav.myBookings") },
                          { href: "/favorites", Icon: Heart, label: t("nav.favorites") },
                        ].map((item) => (
                          <Link key={item.href} href={item.href} onClick={closeAll} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-gray-700 transition-colors">
                            <item.Icon className="w-4 h-4 text-gray-400" />{item.label}
                          </Link>
                        ))}
                        {(user.role === "partner" || user.role === "admin") && (
                          <Link href="/partner" onClick={closeAll} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-gray-700 transition-colors">
                            <Building2 className="w-4 h-4 text-gray-400" /> {t("nav.partnerDashboard")}
                          </Link>
                        )}
                        {user.role === "admin" && (
                          <Link href="/admin" onClick={closeAll} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-gray-700 transition-colors">
                            <Settings className="w-4 h-4 text-gray-400" /> {t("nav.adminDashboard")}
                          </Link>
                        )}
                        <div className="border-t border-gray-100 dark:border-gray-700 mt-1 pt-1">
                          <button
                            onClick={() => { logout(); closeAll(); }}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <LogOut className="w-4 h-4" /> {t("nav.logout")}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link href="/login" className={`px-3 py-2 text-sm font-semibold transition-colors ${transparent ? "text-white/90 hover:text-white" : "text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400"}`}>
                  {t("nav.login")}
                </Link>
                <Link href="/register" className={`px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-95 ${transparent ? "bg-amber-500/90 hover:bg-amber-500 text-white shadow-lg shadow-amber-900/40" : "bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-200 dark:shadow-amber-900/30"}`}>
                  {t("nav.register")}
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => { setMenuOpen(!menuOpen); setLangOpen(false); setUserOpen(false); setExploreOpen(false); }}
              className={`lg:hidden p-2 rounded-lg transition-all ${transparent ? "text-white/90 hover:text-white hover:bg-white/10" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-gray-100 dark:border-gray-800"
            >
              <div className="py-3 flex flex-col gap-0.5">
                <Link href="/" onClick={closeAll} className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive("/") ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600" : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"}`}>
                  {t("nav.home")}
                </Link>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 pt-2 pb-1">{t("nav.explore")}</p>
                {EXPLORE_LINKS.map((link) => {
                  const navKey = link.href.replace("/", "");
                  const LinkIcon = link.Icon;
                  const iconColor = ICON_COLORS[link.href] ?? "text-amber-500";
                  return (
                    <Link key={link.href} href={link.href} onClick={closeAll} className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive(link.href) ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600" : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"}`}>
                      <LinkIcon className={`w-4 h-4 ${iconColor}`} />
                      {t(`nav.${navKey}`, t(`categories.${navKey}`, navKey))}
                    </Link>
                  );
                })}

                {user ? (
                  <>
                    <div className="border-t border-gray-100 dark:border-gray-800 mt-2 pt-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 pb-1">Account</p>
                      <Link href="/bookings" onClick={closeAll} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <BookOpen className="w-4 h-4 text-gray-400" /> {t("nav.myBookings")}
                      </Link>
                      {(user.role === "partner" || user.role === "admin") && (
                        <Link href="/partner" onClick={closeAll} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                          <Building2 className="w-4 h-4 text-gray-400" /> {t("nav.partnerDashboard")}
                        </Link>
                      )}
                      {user.role === "admin" && (
                        <Link href="/admin" onClick={closeAll} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                          <Settings className="w-4 h-4 text-gray-400" /> {t("nav.adminDashboard")}
                        </Link>
                      )}
                      <button onClick={() => { logout(); closeAll(); }} className="w-full text-start flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <LogOut className="w-4 h-4" /> {t("nav.logout")}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="border-t border-gray-100 dark:border-gray-800 mt-2 pt-2 px-4 flex gap-2">
                    <Link href="/login" onClick={closeAll} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold text-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                      {t("nav.login")}
                    </Link>
                    <Link href="/register" onClick={closeAll} className="flex-1 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-bold text-center hover:bg-amber-600 transition-all">
                      {t("nav.register")}
                    </Link>
                  </div>
                )}

                <div className="px-4 mt-2">
                  <Link href="/join" onClick={closeAll} className="flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-sm font-bold transition-all">
                    <Building2 className="w-4 h-4" /> {t("nav.becomePartner")}
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
