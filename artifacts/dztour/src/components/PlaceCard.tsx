import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Heart, Star, MapPin, ChevronRight, Landmark, UtensilsCrossed, Hotel, Car, Compass, Home as HomeIcon, AlertCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ApiListing } from "@/lib/api";

const TYPE_FALLBACK_IMAGES: Record<string, string> = {
  attraction: "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=600&q=75",
  restaurant: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=75",
  hotel: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=75",
  airbnb: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=75",
  car_rental: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&q=75",
  taxi: "https://images.unsplash.com/photo-1597404294360-feeeda04612e?w=600&q=75",
  guide: "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=600&q=75",
  emergency: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=600&q=75",
};

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 to-orange-500",
  restaurant: "from-rose-400 to-pink-500",
  hotel: "from-blue-400 to-indigo-500",
  car_rental: "from-teal-400 to-cyan-500",
  taxi: "from-yellow-400 to-amber-500",
  guide: "from-emerald-400 to-teal-500",
  airbnb: "from-pink-400 to-rose-500",
  emergency: "from-red-400 to-rose-500",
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

  const gradient = TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500";
  const badgeBg = TYPE_BADGE_BG[listing.type] ?? "bg-gray-500";

  const primaryImg = !imgFailed && listing.imageUrl ? listing.imageUrl : undefined;
  const fallbackImg = TYPE_FALLBACK_IMAGES[listing.type];
  const displayImg = primaryImg ?? fallbackImg;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 10) * 0.05 }}
      className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 border border-gray-100 dark:border-gray-700"
    >
      {/* Image area */}
      <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-700">
        {displayImg ? (
          <img
            src={displayImg}
            alt={getName()}
            loading="lazy"
            onError={() => { if (primaryImg) setImgFailed(true); }}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            <TypeIcon type={listing.type} className="w-14 h-14 text-white/30" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />

        {/* Type badge — top start */}
        <div className="absolute top-3 start-3">
          <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${badgeBg} text-white px-2.5 py-1 rounded-full shadow-md`}>
            <TypeIcon type={listing.type} className="w-3 h-3" />
            <span className="capitalize">{listing.type.replace("_", " ")}</span>
          </span>
        </div>

        {/* Featured star — next to type badge if featured */}
        {listing.isFeatured && (
          <div className="absolute top-3 end-12">
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold bg-amber-500 text-white px-2 py-1 rounded-full shadow-md">
              <Star className="w-3 h-3 fill-white" />
            </span>
          </div>
        )}

        {/* Favorite button — top end */}
        <button
          onClick={(e) => { e.preventDefault(); toggleFavorite(listing.id); }}
          className={`absolute top-3 end-3 w-8 h-8 rounded-full backdrop-blur-sm border flex items-center justify-center transition-all active:scale-90 shadow-md ${
            fav
              ? "bg-red-500/90 border-red-400"
              : "bg-black/30 border-white/30 hover:bg-black/50"
          }`}
        >
          <Heart className={`w-4 h-4 transition-all ${fav ? "fill-white text-white" : "fill-none text-white"}`} />
        </button>

        {/* City — bottom start */}
        <div className="absolute bottom-3 start-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-black/40 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/20">
            <MapPin className="w-3 h-3" />
            {listing.city}
          </span>
        </div>

        {/* Price — bottom end */}
        {listing.priceFrom && (
          <div className="absolute bottom-3 end-3">
            <span className="text-[11px] font-black bg-amber-500/95 backdrop-blur-sm text-white px-2.5 py-1 rounded-full shadow">
              {listing.priceFrom.toLocaleString()} {t("common.dzd")}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-black text-gray-900 dark:text-white text-sm leading-tight mb-1.5 line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
          {getName()}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">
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
            className="flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
          >
            {t("common.viewDetails")}
            <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
