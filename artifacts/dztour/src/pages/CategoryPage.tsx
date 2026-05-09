import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { api, type ApiListing } from "@/lib/api";
import { useApp } from "@/context/AppContext";

const CATEGORY_META: Record<string, { icon: string; color: string; bgGrad: string; apiTypes: string[] }> = {
  attraction: { icon: "🏛️", color: "text-amber-600", bgGrad: "from-amber-400 to-orange-500", apiTypes: ["attraction"] },
  restaurant: { icon: "🍽️", color: "text-rose-600", bgGrad: "from-rose-400 to-pink-500", apiTypes: ["restaurant"] },
  hotel: { icon: "🏨", color: "text-blue-600", bgGrad: "from-blue-400 to-indigo-500", apiTypes: ["hotel", "airbnb"] },
  transport: { icon: "🚗", color: "text-teal-600", bgGrad: "from-teal-400 to-cyan-500", apiTypes: ["car_rental", "taxi"] },
  guide: { icon: "🧭", color: "text-emerald-600", bgGrad: "from-emerald-400 to-teal-500", apiTypes: ["guide"] },
};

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
const TYPE_ICONS: Record<string, string> = { attraction: "🏛️", restaurant: "🍽️", hotel: "🏨", car_rental: "🚗", taxi: "🚕", guide: "🧭", airbnb: "🏠", emergency: "🚑" };

interface Props {
  category: keyof typeof CATEGORY_META;
}

export default function CategoryPage({ category }: Props) {
  const { t, i18n } = useTranslation();
  const { isFavorite, toggleFavorite } = useApp();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");
  const [sortBy, setSortBy] = useState<"rating" | "reviews" | "price">("rating");

  const meta = CATEGORY_META[category] ?? CATEGORY_META.attraction;

  useEffect(() => {
    setLoading(true);
    Promise.all(
      meta.apiTypes.map((type) => api.listings.list({ type, limit: 50, page: 1 }).then((r) => r.data))
    ).then((results) => {
      setListings(results.flat());
    }).catch(() => {}).finally(() => setLoading(false));
  }, [category]);

  const cities = useMemo(() => [...new Set(listings.map((l) => l.city))].sort(), [listings]);

  const filtered = useMemo(() => {
    let list = city ? listings.filter((l) => l.city === city) : listings;
    if (sortBy === "rating") return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === "reviews") return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    return [...list].sort((a, b) => (a.priceFrom ?? 999999) - (b.priceFrom ?? 999999));
  }, [listings, city, sortBy]);

  const getName = (l: ApiListing) => lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      {/* Header */}
      <div className={`bg-gradient-to-r ${meta.bgGrad} py-14 px-4`}>
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="text-5xl mb-4">{meta.icon}</div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-2">
              {t(`categories.${category}`, category.charAt(0).toUpperCase() + category.slice(1))}
            </h1>
            <p className="text-white/75 text-lg">{listings.length} places available across Algeria</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">All Cities</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="flex gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1">
            {(["rating", "reviews", "price"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${sortBy === s ? "bg-amber-500 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-900"}`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <span className="flex items-center text-sm text-gray-500 dark:text-gray-400 font-medium ml-auto">
            {filtered.length} {t("search.results")}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-56 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">{meta.icon}</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No places found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">Try clearing your filters</p>
            <button onClick={() => setCity("")} className="px-5 py-2.5 bg-amber-500 text-white rounded-xl font-semibold">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((listing, i) => {
              const fav = isFavorite(listing.id);
              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.06 }}
                  className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700"
                >
                  <div className="relative h-44 overflow-hidden">
                    {listing.imageUrl ? (
                      <img src={listing.imageUrl} alt={getName(listing)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"} opacity-90`}>
                        <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-40">{TYPE_ICONS[listing.type]}</div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 start-3 flex items-center gap-1.5">
                      <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">{listing.city}</span>
                      {listing.isFeatured && <span className="text-xs font-semibold bg-amber-500/90 text-white px-2 py-0.5 rounded-full">⭐ Featured</span>}
                    </div>
                    <button
                      onClick={(e) => { e.preventDefault(); toggleFavorite(listing.id); }}
                      className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center transition-all hover:bg-white/40 active:scale-90"
                    >
                      <svg className={`w-4 h-4 ${fav ? "fill-red-400 stroke-red-400" : "fill-none stroke-white"}`} strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base line-clamp-1 mb-1">{getName(listing)}</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">
                      {(listing.descEn ?? "")?.substring(0, 80)}...
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                        </div>
                        {listing.priceFrom && (
                          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{listing.priceFrom.toLocaleString()} DZD</span>
                        )}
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
