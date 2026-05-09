import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";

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
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"rating" | "name">("rating");

  const filtered = SHOPS
    .filter((s) => activeCategory === "All" || s.category === activeCategory)
    .sort((a, b) => sortBy === "rating" ? b.rating - a.rating : a.name.localeCompare(b.name));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero */}
      <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-orange-500 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-2 text-xs font-bold bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full mb-5 tracking-widest uppercase border border-white/30">
              🛍️ Shopping & Artisans
            </span>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">Local Shops & Artisans</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Discover authentic Algerian craftsmanship — from Berber pottery to Tuareg jewelry, Tlemcen silk to Saharan spices.
            </p>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm">
              <div className="text-center">
                <div className="text-2xl font-black">{SHOPS.length}+</div>
                <div className="text-white/70">Local Shops</div>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <div className="text-2xl font-black">6</div>
                <div className="text-white/70">Cities</div>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <div className="text-2xl font-black">9</div>
                <div className="text-white/70">Categories</div>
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
                    ? "bg-rose-500 text-white shadow-md shadow-rose-200 dark:shadow-rose-900/30"
                    : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-rose-300 hover:text-rose-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "rating" | "name")}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
          >
            <option value="rating">Sort: Top Rated</option>
            <option value="name">Sort: A to Z</option>
          </select>
        </div>

        <p className="text-sm text-gray-500 mb-6">{filtered.length} shops found</p>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((shop, i) => (
            <motion.div
              key={shop.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className={`relative h-40 bg-gradient-to-br ${shop.color} flex items-center justify-center`}>
                <span className="text-6xl group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">{shop.icon}</span>
                <div className="absolute top-3 start-3">
                  <span className="text-xs font-bold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">{shop.category}</span>
                </div>
                <div className="absolute bottom-3 end-3 flex items-center gap-1 bg-black/30 backdrop-blur-sm rounded-full px-2.5 py-1">
                  <svg className="w-3 h-3 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                  <span className="text-xs font-bold text-white">{shop.rating} ({shop.reviews})</span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-black text-gray-900 dark:text-white text-base mb-1 group-hover:text-rose-600 transition-colors line-clamp-1">{shop.name}</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span>📍 {shop.city}</span>
                  <span>🕐 {shop.open}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {shop.tags.map((tag) => (
                    <span key={tag} className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2 mb-4">{shop.desc}</p>
                <div className="flex gap-2">
                  <Link href="/map" className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-gray-700 dark:text-gray-300 hover:text-rose-600 rounded-xl text-sm font-semibold text-center transition-all">
                    📍 View on Map
                  </Link>
                  <Link href="/register" className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-bold text-center transition-all active:scale-95">
                    Visit Shop
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* List your shop CTA */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 border border-rose-100 dark:border-rose-800 rounded-3xl p-8">
            <div className="text-3xl mb-3">🛍️</div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Own a Shop?</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 leading-relaxed">
              List your Algerian shop or artisan workshop on DzTour and reach thousands of tourists looking for authentic local products.
            </p>
            <Link href="/join" className="inline-flex items-center gap-2 px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold text-sm transition-all active:scale-95">
              🚀 List Your Shop
            </Link>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-100 dark:border-amber-800 rounded-3xl p-8">
            <div className="text-3xl mb-3">🎁</div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Looking for Gifts?</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 leading-relaxed">
              Find the perfect authentic Algerian souvenir — handmade crafts, traditional textiles, jewelry, and spices for your loved ones.
            </p>
            <Link href="/search" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-all active:scale-95">
              🔍 Search Products
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
