import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { api, type ApiListing } from "@/lib/api";
import PlaceCard from "@/components/PlaceCard";
import { Search as SearchIcon, X, SlidersHorizontal } from "lucide-react";

const TYPES = ["attraction", "restaurant", "hotel", "guide", "car_rental", "taxi", "airbnb", "emergency"];

const TYPE_EMOJI: Record<string, string> = {
  attraction: "🏛️", restaurant: "🍽️", hotel: "🏨", car_rental: "🚗",
  taxi: "🚕", guide: "🧭", airbnb: "🏠", emergency: "🚑",
};

export default function Search() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [allListings, setAllListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listings.list({ limit: 100, page: 1 }).then((r) => {
      setAllListings(r.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const cities = useMemo(() => [...new Set(allListings.map((l) => l.city))].sort(), [allListings]);

  const results = useMemo(() => {
    return allListings.filter((l) => {
      const q = query.toLowerCase();
      const matchQuery = !q ||
        l.nameEn.toLowerCase().includes(q) ||
        l.nameFr.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        (l.descEn ?? "").toLowerCase().includes(q);
      const matchType = !typeFilter || l.type === typeFilter;
      const matchCity = !cityFilter || l.city === cityFilter;
      return matchQuery && matchType && matchCity;
    });
  }, [allListings, query, typeFilter, cityFilter]);

  const getName = (l: ApiListing) =>
    lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  const hasFilters = query || typeFilter || cityFilter;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero search area */}
      <div className="relative bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 pt-12 pb-16 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 end-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 start-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="max-w-3xl mx-auto relative">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-black text-white mb-2 text-center"
          >
            {t("search.title")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-white/80 text-center text-sm mb-6"
          >
            {t("search.subtitle")}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl shadow-amber-900/20 p-3 flex items-center gap-3"
          >
            <SearchIcon className="w-5 h-5 text-amber-500 shrink-0 ms-1" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none text-base"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        {/* Filters card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 mb-8 flex flex-wrap gap-3 items-center"
        >
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 me-1">
            <SlidersHorizontal className="w-4 h-4" />
            <span className="text-sm font-semibold">{t("search.filter")}</span>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">{t("search.allTypes")}</option>
            {TYPES.map((type) => (
              <option key={type} value={type}>{TYPE_EMOJI[type]} {type.replace("_", " ")}</option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">{t("search.allCities")}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          {hasFilters && (
            <button
              onClick={() => { setQuery(""); setTypeFilter(""); setCityFilter(""); }}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors border border-red-100 dark:border-red-800"
            >
              <X className="w-3.5 h-3.5" />
              {t("search.clearAll")}
            </button>
          )}

          <span className="ms-auto text-sm font-semibold text-gray-500 dark:text-gray-400">
            {results.length} {t("search.results")}
          </span>
        </motion.div>

        {/* Results grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-4xl mb-5">
              🔍
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{t("search.noResults")}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs">
              {t("search.noResultsHint")}
            </p>
            {hasFilters && (
              <button
                onClick={() => { setQuery(""); setTypeFilter(""); setCityFilter(""); }}
                className="mt-5 px-5 py-2.5 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 transition-colors active:scale-95"
              >
                {t("search.clearAll")}
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-10">
            {results.map((listing, i) => (
              <PlaceCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
