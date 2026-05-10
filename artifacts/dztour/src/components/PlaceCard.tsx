import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Heart, Star, MapPin, ChevronRight, Landmark, UtensilsCrossed, Hotel, Car, Compass, Home as HomeIcon, AlertCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ApiListing } from "@/lib/api";

// Multiple fallback images per type for visual variety
const TYPE_FALLBACK_IMAGES: Record<string, string[]> = {
  attraction: [
    "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=700&q=80",
    "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=700&q=80",
    "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=700&q=80",
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=700&q=80",
  ],
  restaurant: [
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=700&q=80",
    "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=700&q=80",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700&q=80",
  ],
  hotel: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&q=80",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&q=80",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&q=80",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&q=80",
  ],
  airbnb: [
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=700&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=700&q=80",
  ],
  car_rental: [
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=700&q=80",
    "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=700&q=80",
  ],
  taxi: [
    "https://images.unsplash.com/photo-1597404294360-feeeda04612e?w=700&q=80",
    "https://images.unsplash.com/photo-1476041800959-2f6bb412c8ce?w=700&q=80",
  ],
  guide: [
    "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=700&q=80",
    "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=700&q=80",
  ],
  emergency: [
    "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=700&q=80",
  ],
};

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-500 to-orange-600",
  restaurant: "from-rose-500 to-pink-600",
  hotel: "from-blue-500 to-indigo-600",
  car_rental: "from-teal-500 to-cyan-600",
  taxi: "from-yellow-500 to-amber-600",
  guide: "from-emerald-500 to-teal-600",
  airbnb: "from-pink-500 to-rose-600",
  emergency: "from-red-500 to-rose-600",
};

const TYPE_BADGE_BG: Record<string, string> = {
  attraction: "bg-amber-500",
  restaurant: "bg-rose-500",
  hotel: "bg-blue-600",
  airbnb: "bg-pink-500",
  car_rental: "bg-teal-500",
  taxi: "bg-yellow-500",
  guide: "bg-emerald-600",
  emergency: "bg-red-600",
};

function TypeIcon({ type, className }: { type: string; className?: string }) {
  switch (type) {
    case "attraction": return <Landmark className={className} />;
    case "restaurant": return <UtensilsCrossed className={className} />;
    case "hotel": return <Hotel className={className} />;
    case "airbnb": return <HomeIcon className={className} />;
    case "car_rental": return <Car className={className} />;
    case "taxi": return <Car className={className} />;
    case "guide": return <Compass className={className} />;
    case "emergency": return <AlertCircle className={className} />;
    default: return <MapPin className={className} />;
  }
}

interface Props {
  listing: ApiListing;
  index?: number;
}

export default function PlaceCard({ listing, index = 0 }: Props) {
  const { t, i18n } = useTranslation();
  const { isFavorite, toggleFavorite } = useApp();
  const lang = i18n.language as "en" | "fr" | "ar";
  const fav = isFavorite(listing.id);

  const [imgFailed, setImgFailed] = useState(false);

  const getName = () =>
    lang === "fr" ? listing.nameFr : lang === "ar" ? listing.nameAr : listing.nameEn;
  const getDesc = () =>
    lang === "fr" ? listing.descFr : lang === "ar" ? listing.descAr : listing.descEn;

  const gradient = TYPE_GRADIENTS[listing.type] ?? "from-gray-500 to-gray-600";
  const badgeBg = TYPE_BADGE_BG[listing.type] ?? "bg-gray-500";

  const primaryImg = !imgFailed && listing.imageUrl ? listing.imageUrl : undefined;
  const fallbackArr = TYPE_FALLBACK_IMAGES[listing.type] ?? TYPE_FALLBACK_IMAGES.attraction;
  const fallbackImg = fallbackArr[listing.id % fallbackArr.length];
  const displayImg = primaryImg ?? fallbackImg;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 12) * 0.05 }}
      className="group relative bg-white dark:bg-gray-800/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-black/10 dark:hover:shadow-black/40 hover:-translate-y-2 transition-all duration-300 border border-gray-100 dark:border-gray-700/60"
    >
      {/* Image area */}
      <div className={`relative h-52 overflow-hidden bg-gradient-to-br ${gradient}`}>
        {displayImg && (
          <img
            src={displayImg}
            alt={getName()}
            loading="lazy"
            onError={() => { if (primaryImg) setImgFailed(true); }}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        )}

        {!displayImg && (
          <div className="absolute inset-0 flex items-center justify-center">
            <TypeIcon type={listing.type} className="w-16 h-16 text-white/20" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />

        {/* Top badges row */}
        <div className="absolute top-3 start-3 end-3 flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${badgeBg} text-white px-2.5 py-1 rounded-full shadow-md`}>
              <TypeIcon type={listing.type} className="w-3 h-3" />
              <span className="capitalize">{listing.type.replace("_", " ")}</span>
            </span>
            {listing.isFeatured && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold bg-amber-500 text-white px-2 py-1 rounded-full shadow-md">
                <Star className="w-3 h-3 fill-white" />
              </span>
            )}
          </div>

          {/* Favorite button */}
          <button
            onClick={(e) => { e.preventDefault(); toggleFavorite(listing.id); }}
            className={`w-8 h-8 rounded-full backdrop-blur-sm border flex items-center justify-center transition-all active:scale-90 shadow-md ${
              fav
                ? "bg-red-500/90 border-red-400"
                : "bg-black/30 border-white/30 hover:bg-black/50"
            }`}
          >
            <Heart className={`w-4 h-4 transition-all ${fav ? "fill-white text-white" : "fill-none text-white"}`} />
          </button>
        </div>

        {/* Bottom info row */}
        <div className="absolute bottom-3 start-3 end-3 flex items-end justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-black/40 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/20">
            <MapPin className="w-3 h-3" />
            {listing.city}
          </span>
          {listing.priceFrom && (
            <span className="text-[11px] font-black bg-amber-500/95 backdrop-blur-sm text-white px-2.5 py-1 rounded-full shadow">
              {listing.priceFrom.toLocaleString()} {t("common.dzd")}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-black text-gray-900 dark:text-white text-sm leading-tight mb-1.5 line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
          {getName()}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3.5 leading-relaxed">
          {(getDesc() ?? "").substring(0, 100)}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, j) => (
                <Star
                  key={j}
                  className={`w-3 h-3 ${
                    j < Math.round(listing.rating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-gray-200 text-gray-200 dark:fill-gray-600 dark:text-gray-600"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-gray-800 dark:text-gray-200 ms-0.5">{listing.rating.toFixed(1)}</span>
            <span className="text-[10px] text-gray-400">({listing.reviewCount})</span>
          </div>
          <Link
            href={`/place/${listing.id}`}
            className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
          >
            {t("common.viewDetails")}
            <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
