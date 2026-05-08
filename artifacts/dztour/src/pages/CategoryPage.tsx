import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { places, cities, type Category } from "@/data/places";
import PlaceCard from "@/components/PlaceCard";

const CATEGORY_META: Record<Category, { icon: string; color: string; bgGrad: string }> = {
  attraction: { icon: "🏛️", color: "text-amber-600", bgGrad: "from-amber-400 to-orange-500" },
  restaurant: { icon: "🍽️", color: "text-rose-600", bgGrad: "from-rose-400 to-pink-500" },
  hotel: { icon: "🏨", color: "text-blue-600", bgGrad: "from-blue-400 to-indigo-500" },
  transport: { icon: "🚗", color: "text-teal-600", bgGrad: "from-teal-400 to-cyan-500" },
};

interface Props {
  category: Category;
}

export default function CategoryPage({ category }: Props) {
  const { t } = useTranslation();
  const [city, setCity] = useState("");
  const [sortBy, setSortBy] = useState<"rating" | "reviews">("rating");

  const meta = CATEGORY_META[category];

  const results = useMemo(() => {
    let list = places.filter((p) => p.category === category && (!city || p.city === city));
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    else list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    return list;
  }, [category, city, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      {/* Header */}
      <div className={`bg-gradient-to-r ${meta.bgGrad} py-14 px-4`}>
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="text-5xl mb-4">{meta.icon}</div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-2">
              {t(`categories.${category}`)}
            </h1>
            <p className="text-white/80 text-lg">{results.length} places in Algeria</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8 bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{t("search.filters")}:</span>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">{t("search.all")} Cities</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="flex gap-2 ms-auto">
            {(["rating", "reviews"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  sortBy === s
                    ? "bg-amber-500 border-amber-500 text-white"
                    : "bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300"
                }`}
              >
                {s === "rating" ? "Top Rated" : "Most Reviews"}
              </button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">{meta.icon}</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No places found</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((place, i) => (
              <PlaceCard key={place.id} place={place} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
