import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useApp } from "@/context/AppContext";
import { api, type ApiListing } from "@/lib/api";

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 via-orange-400 to-red-400",
  restaurant: "from-rose-400 via-pink-400 to-orange-400",
  hotel: "from-blue-400 via-indigo-400 to-purple-400",
  car_rental: "from-teal-400 via-cyan-400 to-blue-400",
  taxi: "from-teal-400 via-cyan-400 to-blue-400",
  guide: "from-emerald-400 via-teal-400 to-cyan-400",
  airbnb: "from-pink-400 via-rose-400 to-red-400",
  emergency: "from-red-400 via-rose-400 to-pink-400",
};
const TYPE_ICONS: Record<string, string> = {
  attraction: "🏛️", restaurant: "🍽️", hotel: "🏨", car_rental: "🚗",
  taxi: "🚕", guide: "🧭", airbnb: "🏠", emergency: "🚑",
};

export default function Favorites() {
  const { t, i18n } = useTranslation();
  const { favorites, toggleFavorite, token } = useApp();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || favorites.size === 0) { setListings([]); return; }
    setLoading(true);
    api.favorites.list().then((favs) => {
      const ids = new Set(favs.map((f) => f.listingId));
      return Promise.all([...ids].map((id) => api.listings.get(id).catch(() => null)));
    }).then((results) => {
      setListings(results.filter(Boolean) as ApiListing[]);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token, favorites.size]);

  const getName = (l: ApiListing) =>
    lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">{t("favorites.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{favorites.size} saved places</p>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full" />
          </div>
        )}

        {!loading && favorites.size === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-5">
              <svg className="w-10 h-10 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t("favorites.empty")}</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">{t("favorites.emptySub")}</p>
            <Link href="/" className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold transition-all">
              {t("home.hero.cta")}
            </Link>
          </motion.div>
        )}

        {!loading && listings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((listing, i) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700"
              >
                <div className="relative h-44 overflow-hidden">
                  {listing.imageUrl ? (
                    <img src={listing.imageUrl} alt={getName(listing)} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"} opacity-90`} />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl opacity-30">{TYPE_ICONS[listing.type] ?? "📍"}</span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-3 start-3">
                    <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">{listing.city}</span>
                  </div>
                  <button
                    onClick={() => toggleFavorite(listing.id)}
                    className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center transition-all hover:bg-white/40"
                  >
                    <svg className="w-4 h-4 fill-red-400 stroke-red-400" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base line-clamp-1 mb-1">{getName(listing)}</h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                      <span className="text-sm font-semibold">{listing.rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                    </div>
                    <Link href={`/place/${listing.id}`} className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                      {t("common.viewDetails")} →
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
