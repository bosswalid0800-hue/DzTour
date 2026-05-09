import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { MapPin, Star, Clock, ShoppingBag } from "lucide-react";

const SHOPS = [
  {
    icon: "🏺", name: "Poterie Berbère Ghardaia", city: "Ghardaia", category: "Handicrafts",
    rating: 4.8, reviews: 214, color: "from-amber-400 to-orange-500",
    desc: "Authentic Mozabite pottery handcrafted by master artisans using centuries-old techniques from the M'Zab Valley.",
    tags: ["Pottery", "Berber", "UNESCO"],
    open: "08:00 - 18:00",
  },
  {
    icon: "🧵", name: "Tlemcen Silk Atelier", city: "Tlemcen", category: "Textiles",
    rating: 4.9, reviews: 178, color: "from-fuchsia-400 to-purple-500",
    desc: "Exquisite hand-woven silk fabrics and traditional Tlemceni wedding dresses crafted by master weavers.",
    tags: ["Silk", "Traditional", "Wedding"],
    open: "09:00 - 20:00",
  },
  {
    icon: "💎", name: "Bijoux Touareg Tamanrasset", city: "Tamanrasset", category: "Jewelry",
    rating: 4.7, reviews: 312, color: "from-yellow-400 to-amber-500",
    desc: "Stunning silver jewelry made by Tuareg craftspeople — necklaces, bracelets, and talismans with deep cultural significance.",
    tags: ["Jewelry", "Tuareg", "Silver"],
    open: "08:30 - 19:00",
  },
  {
    icon: "🌿", name: "Marché des Épices Sahariennes", city: "Ghardaia", category: "Food & Spices",
    rating: 4.6, reviews: 445, color: "from-green-400 to-emerald-500",
    desc: "The finest Saharan spices, Deglet Noor dates, argan oil, and dried herbs sourced directly from desert producers.",
    tags: ["Spices", "Dates", "Organic"],
    open: "07:00 - 21:00",
  },
  {
    icon: "🎸", name: "Instruments Traditionnels Algérois", city: "Algiers", category: "Music",
    rating: 4.8, reviews: 89, color: "from-rose-400 to-pink-500",
    desc: "Traditional Algerian musical instruments — ghaita, bendir, guembri, and Andalusian lutes crafted by master musicians.",
    tags: ["Music", "Instruments", "Artisan"],
    open: "10:00 - 19:00",
  },
  {
    icon: "🪆", name: "Kabyle Art Gallery", city: "Tizi Ouzou", category: "Art & Gallery",
    rating: 4.9, reviews: 156, color: "from-blue-400 to-indigo-500",
    desc: "A curated gallery of contemporary Kabyle art alongside ancient Berber artifacts, figurines, and paintings.",
    tags: ["Art", "Kabyle", "Gallery"],
    open: "09:00 - 18:00",
  },
  {
    icon: "👘", name: "Mode Haïk Constantine", city: "Constantine", category: "Fashion",
    rating: 4.5, reviews: 203, color: "from-violet-400 to-purple-500",
    desc: "Traditional Algerian haute couture — haïk, burnous, gandoura, and modern fusion designs inspired by ancient heritage.",
    tags: ["Fashion", "Traditional", "Couture"],
    open: "09:00 - 20:30",
  },
  {
    icon: "🪵", name: "Ébénisterie Oranaise", city: "Oran", category: "Woodwork",
    rating: 4.7, reviews: 67, color: "from-teal-400 to-cyan-500",
    desc: "Intricately carved cedarwood furniture and decorative items inspired by Moorish geometric patterns from Andalusia.",
    tags: ["Wood", "Moorish", "Furniture"],
    open: "08:00 - 17:00",
  },
  {
    icon: "📚", name: "Librairie Berbère Bejaia", city: "Bejaia", category: "Books & Culture",
    rating: 4.8, reviews: 128, color: "from-orange-400 to-amber-500",
    desc: "Rare Berber language books, manuscripts, maps, and cultural publications documenting Algeria's rich Amazigh heritage.",
    tags: ["Books", "Amazigh", "Culture"],
    open: "09:00 - 19:00",
  },
];

const CATEGORIES = ["All", "Handicrafts", "Textiles", "Jewelry", "Food & Spices", "Art & Gallery", "Fashion", "Music", "Woodwork", "Books & Culture"];

export default function ShopsPage() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"rating" | "name">("rating");

  const filtered = SHOPS
    .filter((s) => activeCategory === "All" || s.category === activeCategory)
    .sort((a, b) => sortBy === "rating" ? b.rating - a.rating : a.name.localeCompare(b.name));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero */}
      <div className="bg-gradient-to-br from-pink-500 via-rose-600 to-orange-500 text-white py-16 px-4 relative overflow-hidden">
        <div className="absolute top-4 end-8 opacity-10">
          <ShoppingBag className="w-40 h-40" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 text-xs font-black bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full mb-5 tracking-widest uppercase border border-white/30">
              <ShoppingBag className="w-3.5 h-3.5" />
              {t("shops.badge")}
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">{t("shops.title")}</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">{t("shops.subtitle")}</p>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm">
              <div className="text-center">
                <div className="text-3xl font-black">{SHOPS.length}+</div>
                <div className="text-white/70">{t("shops.count")}</div>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <div className="text-3xl font-black">6</div>
                <div className="text-white/70">{t("activities.cities")}</div>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <div className="text-3xl font-black">{CATEGORIES.length - 1}</div>
                <div className="text-white/70">{t("shops.categories")}</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeCategory === cat
                    ? "bg-pink-600 text-white shadow-md shadow-pink-200 dark:shadow-pink-900/30"
                    : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-pink-300 hover:text-pink-600"
                }`}
              >
                {cat === "All" ? t("shops.all") : cat}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "rating" | "name")}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-pink-400"
          >
            <option value="rating">{t("shops.sortRating")}</option>
            <option value="name">{t("shops.sortName")}</option>
          </select>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{filtered.length} {t("shops.found")}</p>

        {filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-pink-100 dark:bg-pink-900/30 rounded-full flex items-center justify-center mb-4">
              <ShoppingBag className="w-10 h-10 text-pink-400" />
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{t("categoryPage.noPlaces")}</h3>
            <button onClick={() => setActiveCategory("All")} className="mt-4 px-6 py-2.5 bg-pink-600 text-white rounded-xl font-semibold">
              {t("categoryPage.clearFilters")}
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((shop, i) => (
              <motion.div
                key={shop.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`relative h-44 bg-gradient-to-br ${shop.color} flex items-center justify-center overflow-hidden`}>
                  <span className="text-7xl group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">{shop.icon}</span>
                  <div className="absolute top-3 start-3">
                    <span className="text-xs font-black bg-white/95 text-gray-800 px-2.5 py-1 rounded-full shadow">{shop.category}</span>
                  </div>
                  <div className="absolute top-3 end-3 flex items-center gap-1 bg-black/25 backdrop-blur-sm rounded-full px-2 py-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-black text-white">{shop.rating}</span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-black text-gray-900 dark:text-white text-base mb-1 leading-tight group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors line-clamp-1">{shop.name}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{shop.city}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{shop.open}</span>
                    <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{shop.reviews} {t("place.reviews")}</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2 mb-4">{shop.desc}</p>
                  <div className="flex gap-2">
                    <Link href="/map" className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold text-center transition-all">
                      {t("shops.viewMap")}
                    </Link>
                    <Link href="/register" className="flex-1 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold text-center transition-all shadow-sm shadow-pink-200 dark:shadow-pink-900/30">
                      {t("shops.visitShop")}
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* CTAs */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 border border-pink-100 dark:border-pink-800 rounded-3xl p-8 text-center">
            <div className="text-4xl mb-4">🏪</div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{t("shops.ctaOwnTitle")}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">{t("shops.ctaOwnDesc")}</p>
            <Link href="/join" className="inline-flex items-center gap-2 px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-all active:scale-95">
              {t("shops.listShop")}
            </Link>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-100 dark:border-amber-800 rounded-3xl p-8 text-center">
            <div className="text-4xl mb-4">🎁</div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{t("shops.ctaGiftTitle")}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">{t("shops.ctaGiftDesc")}</p>
            <Link href="/search" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-all active:scale-95">
              {t("shops.searchProducts")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
