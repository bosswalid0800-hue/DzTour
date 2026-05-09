import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { api, type ApiListing } from "@/lib/api";
import { useApp } from "@/context/AppContext";

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 to-orange-500",
  restaurant: "from-rose-400 to-pink-500",
  hotel: "from-blue-400 to-indigo-500",
  airbnb: "from-pink-400 to-rose-500",
  car_rental: "from-teal-400 to-cyan-500",
  taxi: "from-yellow-400 to-amber-500",
  guide: "from-emerald-400 to-teal-500",
  emergency: "from-red-400 to-rose-500",
};
const TYPE_ICONS: Record<string, string> = {
  attraction: "🏛️", restaurant: "🍽️", hotel: "🏨", car_rental: "🚗",
  taxi: "🚕", guide: "🧭", airbnb: "🏠", emergency: "🚑",
};
const TYPES = ["attraction", "restaurant", "hotel", "guide", "car_rental", "taxi", "airbnb", "emergency"];

export default function Search() {
  const { t, i18n } = useTranslation();
  const { isFavorite, toggleFavorite } = useApp();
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      {/* Search hero */}
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-extrabold text-white mb-6 text-center">Search Algeria</h1>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none text-base"
            />
            {query && (
              <button onClick={() => setQuery("")} className="text-gray-400 hover:text-gray-600 transition-colors text-lg">✕</button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">All Types</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t.replace("_", " ")}</option>
            ))}
          </select>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">All Cities</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {(query || typeFilter || cityFilter) && (
            <button
              onClick={() => { setQuery(""); setTypeFilter(""); setCityFilter(""); }}
              className="px-4 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              Clear All
            </button>
          )}
          <span className="flex items-center text-sm text-gray-500 dark:text-gray-400 font-medium ml-auto">
            {results.length} {t("search.results")}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-56 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t("search.noResults")}</h3>
            <p className="text-gray-500 dark:text-gray-400">Try different keywords or remove filters</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((listing, i) => {
              const fav = isFavorite(listing.id);
              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 6) * 0.05 }}
                  className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700"
                >
                  <div className="relative h-44 overflow-hidden">
                    {listing.imageUrl ? (
                      <img src={listing.imageUrl} alt={getName(listing)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"}`}>
                        <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-30">
                          {TYPE_ICONS[listing.type]}
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 start-3 flex gap-1.5">
                      <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">
                        {listing.city}
                      </span>
                      <span className="text-xs font-semibold bg-black/30 backdrop-blur-sm text-white px-2.5 py-1 rounded-full capitalize">
                        {listing.type.replace("_", " ")}
                      </span>
                    </div>
                    <button
                      onClick={(e) => { e.preventDefault(); toggleFavorite(listing.id); }}
                      className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center hover:bg-white/40 transition-all active:scale-90"
                    >
                      <svg className={`w-4 h-4 ${fav ? "fill-red-400 stroke-red-400" : "fill-none stroke-white"}`} strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base line-clamp-1 mb-1">
                      {getName(listing)}
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">
                      {(listing.descEn ?? "").substring(0, 80)}...
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24">
                          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                      </div>
                      <Link href={`/place/${listing.id}`} className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1">
                        {t("common.viewDetails")}
                        <svg className="w-3.5 h-3.5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
