import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useApp } from "@/context/AppContext";
import type { Place } from "@/data/places";

const CATEGORY_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 via-orange-400 to-red-400",
  restaurant: "from-rose-400 via-pink-400 to-orange-400",
  hotel: "from-blue-400 via-indigo-400 to-purple-400",
  transport: "from-teal-400 via-cyan-400 to-blue-400",
};

const CATEGORY_ICONS: Record<string, string> = {
  attraction: "🏛️",
  restaurant: "🍽️",
  hotel: "🏨",
  transport: "🚗",
};

interface Props {
  place: Place;
  index?: number;
}

export default function PlaceCard({ place, index = 0 }: Props) {
  const { t, i18n } = useTranslation();
  const { isFavorite, toggleFavorite } = useApp();
  const lang = i18n.language as "en" | "fr" | "ar";
  const fav = isFavorite(place.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700"
    >
      {/* Image / Gradient */}
      <div className="relative h-44 overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${CATEGORY_GRADIENTS[place.category]} opacity-90`} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl opacity-40">{CATEGORY_ICONS[place.category]}</span>
        </div>
        {/* Overlay info */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 start-3 flex items-center gap-1.5">
          <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">
            {place.city}
          </span>
        </div>
        {/* Favorite button */}
        <button
          onClick={(e) => { e.preventDefault(); toggleFavorite(place.id); }}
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

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight mb-1 line-clamp-1">
          {place.name[lang] || place.name.en}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-3 leading-relaxed">
          {place.description[lang]?.substring(0, 90) || place.description.en?.substring(0, 90)}...
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{place.rating.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({place.reviewCount})</span>
          </div>
          <Link
            href={`/place/${place.id}`}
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
