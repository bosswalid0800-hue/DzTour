import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Search, MapPin, Star, Phone, ChevronRight, Filter, X } from "lucide-react";
import { api, type SbHotel, type SbRestaurant, type SbPlace, type SbTaxi } from "@/lib/api";

type EntityType = "hotel" | "restaurant" | "place" | "taxi";
type AnyItem = SbHotel | SbRestaurant | SbPlace | SbTaxi;

interface Props {
  type: EntityType;
}

const CONFIG = {
  hotel: {
    title: { en: "Hotels", fr: "Hôtels", ar: "الفنادق" },
    subtitle: { en: "Find the perfect accommodation across Algeria", fr: "Trouvez le logement idéal en Algérie", ar: "اعثر على الإقامة المثالية في الجزائر" },
    icon: "🏨",
    color: "from-blue-500 to-indigo-600",
    light: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    detailBase: "/sb/hotels",
  },
  restaurant: {
    title: { en: "Restaurants", fr: "Restaurants", ar: "المطاعم" },
    subtitle: { en: "Discover Algeria's finest dining experiences", fr: "Découvrez la gastronomie algérienne", ar: "اكتشف أفضل تجارب الطعام في الجزائر" },
    icon: "🍽️",
    color: "from-rose-500 to-pink-600",
    light: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
    detailBase: "/sb/restaurants",
  },
  place: {
    title: { en: "Tourist Attractions", fr: "Sites Touristiques", ar: "المعالم السياحية" },
    subtitle: { en: "Explore Algeria's breathtaking landmarks", fr: "Explorez les merveilles de l'Algérie", ar: "استكشف المعالم الرائعة في الجزائر" },
    icon: "🏛️",
    color: "from-amber-500 to-orange-600",
    light: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    detailBase: "/sb/places",
  },
  taxi: {
    title: { en: "Taxi & Transport", fr: "Taxi & Transport", ar: "التاكسي والنقل" },
    subtitle: { en: "Reliable taxi drivers across Algeria", fr: "Des chauffeurs de taxi fiables en Algérie", ar: "سائقو تاكسي موثوقون في الجزائر" },
    icon: "🚕",
    color: "from-yellow-500 to-amber-600",
    light: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    detailBase: "/sb/taxis",
  },
};

const CITIES = ["Algiers", "Oran", "Constantine", "Annaba", "Blida", "Tlemcen", "Béjaïa", "Sétif", "Ghardaïa", "Tamanrasset", "Tipaza", "Tizi Ouzou"];
const CATEGORIES = ["History", "Nature", "Beach", "Desert", "Culture", "Adventure", "Religious", "Archaeological"];
const REST_TYPES = ["Algerian", "Mediterranean", "International", "Fast Food", "Traditional", "Seafood", "Vegetarian"];

function StarDisplay({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={12} className={s <= value ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-600"} />
      ))}
    </div>
  );
}

function ItemCard({ item, type, cfg }: { item: AnyItem; type: EntityType; cfg: typeof CONFIG[EntityType] }) {
  const getName = () => {
    if (type === "hotel") return (item as SbHotel).hotel_name;
    if (type === "taxi") return (item as SbTaxi).driver_name;
    return (item as SbRestaurant | SbPlace).name;
  };
  const getImage = () => {
    if (type === "taxi") return null;
    return (item as any).image_url;
  };
  const getExtra = () => {
    if (type === "hotel") {
      const h = item as SbHotel;
      return h.stars ? `${"★".repeat(h.stars)} • ${h.price ? h.price.toLocaleString() + " DZD" : "Contact for price"}` : "";
    }
    if (type === "restaurant") return (item as SbRestaurant).type || "";
    if (type === "place") return (item as SbPlace).category || "";
    if (type === "taxi") {
      const t = item as SbTaxi;
      return t.car_type || "Standard";
    }
    return "";
  };

  const img = getImage();
  const FALLBACKS: Record<EntityType, string> = {
    hotel: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80",
    restaurant: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80",
    place: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600&q=80",
    taxi: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=600&q=80",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-700 transition-all duration-300 group"
    >
      <Link href={`${cfg.detailBase}/${(item as any).id}`}>
        {type !== "taxi" && (
          <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-700">
            <img
              src={img || FALLBACKS[type]}
              alt={getName()}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).src = FALLBACKS[type]; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            {type === "hotel" && (item as SbHotel).stars && (
              <div className="absolute top-3 end-3 bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {"★".repeat((item as SbHotel).stars!)}
              </div>
            )}
            {type === "restaurant" && (item as SbRestaurant).rating && (
              <div className="absolute top-3 end-3 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <Star size={10} className="fill-amber-400 text-amber-400" />
                {(item as SbRestaurant).rating!.toFixed(1)}
              </div>
            )}
          </div>
        )}
        <div className={`p-5 ${type === "taxi" ? "pt-5" : ""}`}>
          {type === "taxi" && (
            <div className="w-14 h-14 bg-yellow-100 dark:bg-yellow-900/30 rounded-2xl flex items-center justify-center text-3xl mb-4">🚕</div>
          )}
          <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-1 line-clamp-2">{getName()}</h3>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mb-2">
            <MapPin size={13} className="text-amber-500 shrink-0" />
            <span>{(item as any).city}</span>
          </div>
          {getExtra() && (
            <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.light} mb-3`}>
              {getExtra()}
            </span>
          )}
          {(item as any).description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{(item as any).description}</p>
          )}
          {type === "taxi" && (item as SbTaxi).phone && (
            <div className="flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
              <Phone size={14} /> {(item as SbTaxi).phone}
            </div>
          )}
          {type === "hotel" && (item as SbHotel).price && (
            <div className="text-amber-600 dark:text-amber-400 font-bold text-sm">
              From {((item as SbHotel).price!).toLocaleString()} DZD / night
            </div>
          )}
          <div className="flex items-center justify-end mt-3">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 group-hover:gap-2 transition-all">
              View Details <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-pulse">
      <div className="h-48 bg-gray-200 dark:bg-gray-700" />
      <div className="p-5 space-y-3">
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
      </div>
    </div>
  );
}

export default function SbListingPage({ type }: Props) {
  const { i18n } = useTranslation();
  const lang = (i18n.language as "en" | "fr" | "ar") in CONFIG.hotel.title ? i18n.language as "en" | "fr" | "ar" : "en";
  const cfg = CONFIG[type];

  const [items, setItems] = useState<AnyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sub, setSub] = useState(""); // category (place) or type (restaurant)
  const [showFilters, setShowFilters] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (q) params.q = q;
      if (city) params.city = city;
      if (sub) {
        if (type === "place") params.category = sub;
        if (type === "restaurant") params.type = sub;
      }
      let data: AnyItem[] = [];
      if (type === "hotel") data = await api.sb.hotels.list(params);
      else if (type === "restaurant") data = await api.sb.restaurants.list(params);
      else if (type === "place") data = await api.sb.places.list(params);
      else if (type === "taxi") data = await api.sb.taxis.list(params);
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [type, q, city, sub]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const clearFilters = () => { setQ(""); setCity(""); setSub(""); };
  const hasFilters = q || city || sub;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
      {/* Hero */}
      <div className={`bg-gradient-to-br ${cfg.color} text-white py-14 px-4`}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-5xl mb-3">{cfg.icon}</div>
            <h1 className="text-4xl font-extrabold mb-2">{cfg.title[lang]}</h1>
            <p className="text-white/80 text-lg mb-6">{cfg.subtitle[lang]}</p>
            {/* Search bar */}
            <div className="flex gap-2 max-w-2xl">
              <div className="flex-1 relative">
                <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={type === "taxi" ? "Search by driver name or city..." : "Search by name, city, description..."}
                  className="w-full ps-11 pe-4 py-3.5 rounded-2xl text-gray-900 font-medium shadow-xl focus:outline-none focus:ring-4 focus:ring-white/30"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-3.5 rounded-2xl font-bold flex items-center gap-2 transition-all ${showFilters ? "bg-white text-gray-900" : "bg-white/20 text-white border border-white/30 hover:bg-white/30"}`}
              >
                <Filter size={18} />
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">City</label>
              <select value={city} onChange={(e) => setCity(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400">
                <option value="">All Cities</option>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {type === "place" && (
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Category</label>
                <select value={sub} onChange={(e) => setSub(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="">All Categories</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            )}
            {type === "restaurant" && (
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Cuisine Type</label>
                <select value={sub} onChange={(e) => setSub(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="">All Types</option>
                  {REST_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            )}
            {hasFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600 px-3 py-2">
                <X size={14} /> Clear All
              </button>
            )}
          </div>
        </motion.div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {loading ? "Loading..." : `${items.length} ${items.length === 1 ? cfg.title[lang].slice(0, -1) : cfg.title[lang]} found`}
            </p>
            {hasFilters && (
              <div className="flex flex-wrap gap-2 mt-2">
                {city && <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">{city} <button onClick={() => setCity("")}><X size={10} /></button></span>}
                {sub && <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">{sub} <button onClick={() => setSub("")}><X size={10} /></button></span>}
              </div>
            )}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">{cfg.icon}</div>
            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No results found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {hasFilters ? "Try adjusting your filters" : "Be the first to add a listing!"}
            </p>
            {hasFilters && (
              <button onClick={clearFilters} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm">Clear filters</button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => (
              <ItemCard key={(item as any).id} item={item} type={type} cfg={cfg} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
