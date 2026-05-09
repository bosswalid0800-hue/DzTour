import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Landmark, UtensilsCrossed, Hotel, Car, Compass,
  SlidersHorizontal,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";
import { SkeletonCard } from "@/components/SkeletonCard";
import PlaceCard from "@/components/PlaceCard";

const CATEGORY_META: Record<string, {
  Icon: React.FC<{ className?: string }>;
  color: string;
  bgGrad: string;
  textColor: string;
  apiTypes: string[];
  descKey: string;
  heroImg: string;
}> = {
  attraction: {
    Icon: Landmark,
    color: "text-amber-600 dark:text-amber-400",
    bgGrad: "from-amber-500 via-orange-500 to-amber-700",
    textColor: "amber",
    apiTypes: ["attraction"],
    descKey: "categories.attraction",
    heroImg: "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=1200&q=75",
  },
  restaurant: {
    Icon: UtensilsCrossed,
    color: "text-rose-600 dark:text-rose-400",
    bgGrad: "from-rose-500 via-pink-500 to-rose-700",
    textColor: "rose",
    apiTypes: ["restaurant"],
    descKey: "categories.restaurant",
    heroImg: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=75",
  },
  hotel: {
    Icon: Hotel,
    color: "text-blue-600 dark:text-blue-400",
    bgGrad: "from-blue-500 via-indigo-500 to-blue-700",
    textColor: "blue",
    apiTypes: ["hotel", "airbnb"],
    descKey: "categories.hotel",
    heroImg: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=75",
  },
  transport: {
    Icon: Car,
    color: "text-teal-600 dark:text-teal-400",
    bgGrad: "from-teal-500 via-cyan-500 to-teal-700",
    textColor: "teal",
    apiTypes: ["car_rental", "taxi"],
    descKey: "categories.transport",
    heroImg: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&q=75",
  },
  guide: {
    Icon: Compass,
    color: "text-emerald-600 dark:text-emerald-400",
    bgGrad: "from-emerald-500 via-teal-500 to-emerald-700",
    textColor: "emerald",
    apiTypes: ["guide"],
    descKey: "categories.guide",
    heroImg: "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=1200&q=75",
  },
};


interface Props {
  category: keyof typeof CATEGORY_META;
}

export default function CategoryPage({ category }: Props) {
  const { t } = useTranslation();
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");
  const [sortBy, setSortBy] = useState<"rating" | "reviews" | "price">("rating");

  const meta = CATEGORY_META[category] ?? CATEGORY_META.attraction;
  const CategoryIcon = meta.Icon;

  useEffect(() => {
    setLoading(true);
    setListings([]);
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

  const SORT_LABELS: Record<string, string> = {
    rating: t("categoryPage.sortRating"),
    reviews: t("categoryPage.sortReviews"),
    price: t("categoryPage.sortPrice"),
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero Banner */}
      <div className={`relative bg-gradient-to-br ${meta.bgGrad} py-20 px-4 overflow-hidden`}>
        {/* Real background photo */}
        <img
          src={meta.heroImg}
          alt={category}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-30 dark:opacity-20 mix-blend-overlay"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-6 start-10">
            <CategoryIcon className="w-48 h-48 text-white" />
          </div>
          <div className="absolute bottom-4 end-10">
            <CategoryIcon className="w-28 h-28 text-white" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-5 border border-white/30 shadow-xl">
              <CategoryIcon className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight drop-shadow-lg">
              {t(`categories.${category}`, category.charAt(0).toUpperCase() + category.slice(1))}
            </h1>
            <p className="text-white/90 text-lg font-medium drop-shadow">
              {loading ? (
                <span className="inline-block w-48 h-5 bg-white/20 rounded-full animate-pulse" />
              ) : (
                <>{listings.length} {t("categoryPage.placesAvailable")}</>
              )}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 shadow-sm">
            <SlidersHorizontal className="w-4 h-4 text-gray-400" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="text-sm font-medium text-gray-700 dark:text-gray-300 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">{t("categoryPage.allCities")}</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="flex gap-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1 shadow-sm">
            {(["rating", "reviews", "price"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  sortBy === s
                    ? "bg-amber-500 text-white shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {SORT_LABELS[s]}
              </button>
            ))}
          </div>

          <span className="text-sm text-gray-500 dark:text-gray-400 font-medium ms-auto">
            {loading ? (
              <span className="inline-block w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
            ) : (
              <>{filtered.length} {t("search.results")}</>
            )}
          </span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-5">
              <CategoryIcon className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t("categoryPage.noPlaces")}</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs">{t("categoryPage.noPlacesDesc")}</p>
            <button
              onClick={() => { setCity(""); }}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold transition-all active:scale-95"
            >
              {t("categoryPage.clearFilters")}
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((listing, i) => (
              <PlaceCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
