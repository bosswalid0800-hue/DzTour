import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Landmark, UtensilsCrossed, Hotel, Car, Compass,
  MapPin, Star, Heart, ChevronRight, SlidersHorizontal,
  Wifi, Clock, Phone, DollarSign,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { SkeletonCard } from "@/components/SkeletonCard";

const CATEGORY_META: Record<string, {
  Icon: React.FC<{ className?: string }>;
  color: string;
  bgGrad: string;
  textColor: string;
  apiTypes: string[];
  descKey: string;
}> = {
  attraction: {
    Icon: Landmark,
    color: "text-amber-600 dark:text-amber-400",
    bgGrad: "from-amber-400 via-orange-500 to-amber-600",
    textColor: "amber",
    apiTypes: ["attraction"],
    descKey: "categories.attraction",
  },
  restaurant: {
    Icon: UtensilsCrossed,
    color: "text-rose-600 dark:text-rose-400",
    bgGrad: "from-rose-400 via-pink-500 to-rose-600",
    textColor: "rose",
    apiTypes: ["restaurant"],
    descKey: "categories.restaurant",
  },
  hotel: {
    Icon: Hotel,
    color: "text-blue-600 dark:text-blue-400",
    bgGrad: "from-blue-400 via-indigo-500 to-blue-600",
    textColor: "blue",
    apiTypes: ["hotel", "airbnb"],
    descKey: "categories.hotel",
  },
  transport: {
    Icon: Car,
    color: "text-teal-600 dark:text-teal-400",
    bgGrad: "from-teal-400 via-cyan-500 to-teal-600",
    textColor: "teal",
    apiTypes: ["car_rental", "taxi"],
    descKey: "categories.transport",
  },
  guide: {
    Icon: Compass,
    color: "text-emerald-600 dark:text-emerald-400",
    bgGrad: "from-emerald-400 via-teal-500 to-emerald-600",
    textColor: "emerald",
    apiTypes: ["guide"],
    descKey: "categories.guide",
  },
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

const TYPE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  attraction: ({ className }) => <Landmark className={className} />,
  restaurant: ({ className }) => <UtensilsCrossed className={className} />,
  hotel: ({ className }) => <Hotel className={className} />,
  airbnb: ({ className }) => <Hotel className={className} />,
  car_rental: ({ className }) => <Car className={className} />,
  taxi: ({ className }) => <Car className={className} />,
  guide: ({ className }) => <Compass className={className} />,
};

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

  const getName = (l: ApiListing) =>
    lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  const getDesc = (l: ApiListing) =>
    lang === "ar" ? (l.descAr ?? l.descEn ?? "") : lang === "fr" ? (l.descFr ?? l.descEn ?? "") : (l.descEn ?? "");

  const SORT_LABELS: Record<string, string> = {
    rating: t("categoryPage.sortRating"),
    reviews: t("categoryPage.sortReviews"),
    price: t("categoryPage.sortPrice"),
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero Banner */}
      <div className={`relative bg-gradient-to-br ${meta.bgGrad} py-16 px-4 overflow-hidden`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 start-8 text-white">
            <CategoryIcon className="w-40 h-40 opacity-20" />
          </div>
          <div className="absolute bottom-4 end-8 text-white">
            <CategoryIcon className="w-24 h-24 opacity-10" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-5 border border-white/30">
              <CategoryIcon className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight">
              {t(`categories.${category}`, category.charAt(0).toUpperCase() + category.slice(1))}
            </h1>
            <p className="text-white/80 text-lg font-medium">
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
            {filtered.map((listing, i) => {
              const fav = isFavorite(listing.id);
              const TypeIcon = TYPE_ICONS[listing.type];

              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.05 }}
                  className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 dark:border-gray-700"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    {listing.imageUrl ? (
                      <img
                        src={listing.imageUrl}
                        alt={getName(listing)}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                          (e.target as HTMLImageElement).nextElementSibling?.classList.remove("hidden");
                        }}
                      />
                    ) : null}
                    {/* Fallback gradient */}
                    <div className={`${listing.imageUrl ? "hidden" : ""} absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"} flex items-center justify-center`}>
                      {TypeIcon && <TypeIcon className="w-16 h-16 text-white/30" />}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    {/* Badges */}
                    <div className="absolute top-3 start-3 flex gap-1.5 flex-wrap">
                      {listing.priceFrom && (
                        <span className="text-xs font-bold bg-amber-500/95 text-white px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          {listing.priceFrom.toLocaleString()} {t("common.dzd")}
                        </span>
                      )}
                      {listing.isFeatured && (
                        <span className="text-xs font-bold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">
                          ⭐ {t("categoryPage.featured")}
                        </span>
                      )}
                    </div>

                    {/* City */}
                    <div className="absolute bottom-3 start-3">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-black/30 backdrop-blur-sm text-white px-2.5 py-1 rounded-full">
                        <MapPin className="w-3 h-3" />
                        {listing.city}
                      </span>
                    </div>

                    {/* Favorite button */}
                    <button
                      onClick={(e) => { e.preventDefault(); toggleFavorite(listing.id); }}
                      className={`absolute top-3 end-3 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90 backdrop-blur-sm border ${
                        fav
                          ? "bg-red-500 border-red-400 shadow-lg shadow-red-500/30"
                          : "bg-black/20 border-white/30 hover:bg-black/40"
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${fav ? "fill-white text-white" : "text-white"}`}
                        fill={fav ? "white" : "none"}
                      />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-black text-gray-900 dark:text-white text-base line-clamp-1 mb-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {getName(listing)}
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">
                      {getDesc(listing).substring(0, 85)}...
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                        </div>
                        {listing.phone && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {listing.phone}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/place/${listing.id}`}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-400 rounded-xl text-xs font-bold transition-all active:scale-95"
                      >
                        {t("common.viewDetails")}
                        <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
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
