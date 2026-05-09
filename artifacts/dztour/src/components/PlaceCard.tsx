import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useApp } from "@/context/AppContext";
import type { ApiListing } from "@/lib/api";

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 via-orange-400 to-red-400",
  restaurant: "from-rose-400 via-pink-400 to-orange-400",
  hotel: "from-blue-400 via-indigo-400 to-purple-400",
  car_rental: "from-teal-400 via-cyan-400 to-blue-400",
  taxi: "from-yellow-400 via-amber-400 to-orange-400",
  guide: "from-emerald-400 via-teal-400 to-cyan-400",
  airbnb: "from-pink-400 via-rose-400 to-red-400",
  emergency: "from-red-400 via-rose-400 to-pink-400",
};

const TYPE_ICONS: Record<string, string> = {
  attraction: "🏛️",
  restaurant: "🍽️",
  hotel: "🏨",
  car_rental: "🚗",
  taxi: "🚕",
  guide: "🧭",
  airbnb: "🏠",
  emergency: "🚑",
};

interface Props {
  listing: ApiListing;
  index?: number;
}

export default function PlaceCard({ listing, index = 0 }: Props) {
  const { t, i18n } = useTranslation();
  const { isFavorite, toggleFavorite } = useApp();
  const lang = i18n.language as "en" | "fr" | "ar";
  const fav = isFavorite(listing.id);

  const getName = () =>
    lang === "fr" ? listing.nameFr : lang === "ar" ? listing.nameAr : listing.nameEn;
  const getDesc = () =>
    lang === "fr" ? listing.descFr : lang === "ar" ? listing.descAr : listing.descEn;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700"
    >
      <div className="relative h-44 overflow-hidden">
        {listing.imageUrl ? (
          <img
            src={listing.imageUrl}
            alt={getName()}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"} opacity-90`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl opacity-40">{TYPE_ICONS[listing.type] ?? "📍"}</span>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 start-3 flex items-center gap-1.5">
          <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">
            {listing.city}
          </span>
          {listing.isFeatured && (
            <span className="text-xs font-semibold bg-amber-500/90 text-white px-2 py-0.5 rounded-full">⭐</span>
          )}
        </div>
        <button
          onClick={(e) => { e.preventDefault(); toggleFavorite(listing.id); }}
          className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center transition-all hover:bg-white/40 active:scale-90"
        >
          <svg
            className={`w-4 h-4 transition-all ${fav ? "fill-red-400 stroke-red-400" : "fill-none stroke-white"}`}
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight mb-1 line-clamp-1">
          {getName()}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-3 leading-relaxed">
          {(getDesc() ?? "")?.substring(0, 90)}...
        </p>

        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">({listing.reviewCount})</span>
            </div>
            {listing.priceFrom && (
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                {listing.priceFrom.toLocaleString()} DZD
              </span>
            )}
          </div>
          <Link
            href={`/place/${listing.id}`}
            className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 transition-colors flex items-center gap-1"
          >
            {t("common.viewDetails")}
            <svg className="w-3.5 h-3.5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
