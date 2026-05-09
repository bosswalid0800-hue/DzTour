import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { api, type ApiListing } from "@/lib/api";
import algiersImg from "@assets/algeria-algiers.png";
import saharaImg from "@assets/algeria-sahara.png";

const CATEGORY_INFO = [
  { type: "attraction", href: "/attractions", icon: "🏛️", color: "from-amber-400 to-orange-500", label: "Attractions" },
  { type: "restaurant", href: "/restaurants", icon: "🍽️", color: "from-rose-400 to-pink-500", label: "Restaurants" },
  { type: "hotel", href: "/hotels", icon: "🏨", color: "from-blue-400 to-indigo-500", label: "Hotels" },
  { type: "guide", href: "/guides", icon: "🧭", color: "from-emerald-400 to-teal-500", label: "Guides" },
  { type: "car_rental", href: "/transport", icon: "🚗", color: "from-teal-400 to-cyan-500", label: "Car Rental" },
  { type: "taxi", href: "/transport", icon: "🚕", color: "from-yellow-400 to-amber-500", label: "Taxi" },
];

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 to-orange-500",
  restaurant: "from-rose-400 to-pink-500",
  hotel: "from-blue-400 to-indigo-500",
  guide: "from-emerald-400 to-teal-500",
  car_rental: "from-teal-400 to-cyan-500",
  taxi: "from-yellow-400 to-amber-500",
  airbnb: "from-pink-400 to-rose-500",
  emergency: "from-red-400 to-rose-500",
};
const TYPE_ICONS: Record<string, string> = { attraction: "🏛️", restaurant: "🍽️", hotel: "🏨", guide: "🧭", car_rental: "🚗", taxi: "🚕", airbnb: "🏠", emergency: "🚑" };

export default function Home() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [featured, setFeatured] = useState<{ hotels: ApiListing[]; restaurants: ApiListing[]; attractions: ApiListing[]; guides: ApiListing[] }>({ hotels: [], restaurants: [], attractions: [], guides: [] });
  const [topRated, setTopRated] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.listings.featured(),
      api.listings.list({ page: 1, limit: 10 }),
    ]).then(([feat, all]) => {
      setFeatured(feat);
      const sorted = [...all.data].sort((a, b) => b.rating - a.rating).slice(0, 3);
      setTopRated(sorted);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const getName = (l: ApiListing) => lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;
  const allFeatured = [...featured.hotels, ...featured.restaurants, ...featured.attractions, ...featured.guides].slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero */}
      <section className="relative h-[85vh] min-h-[500px] overflow-hidden">
        <div className="absolute inset-0">
          <img src={algiersImg} alt="Algeria" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />
        </div>

        <div className="relative h-full flex flex-col items-center justify-center px-4 text-center text-white">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-block text-sm font-semibold bg-amber-500/90 backdrop-blur-sm px-4 py-1.5 rounded-full mb-5 tracking-wide uppercase">
              Algeria Tourism Super-App
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-4 leading-tight tracking-tight">
              {t("home.hero.title")}
            </h1>
            <p className="text-lg sm:text-xl text-white/85 max-w-2xl mx-auto mb-8 leading-relaxed">
              {t("home.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/attractions" className="px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold text-base transition-all shadow-lg hover:shadow-amber-500/40 active:scale-95">
                {t("home.hero.cta")}
              </Link>
              <Link href="/map" className="px-7 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-xl font-semibold text-base border border-white/30 transition-all active:scale-95">
                {t("nav.map")}
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 px-4 pb-0 flex justify-center">
          <Link href="/search" className="w-full max-w-xl mb-[-24px]">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center gap-3 hover:shadow-amber-100 dark:hover:shadow-amber-900/20 transition-all cursor-pointer">
              <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-gray-400 dark:text-gray-500 text-sm">{t("search.placeholder")}</span>
            </div>
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        {/* Categories */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{t("home.categories")}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {CATEGORY_INFO.map((cat, i) => (
              <motion.div key={cat.type + cat.href} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <Link href={cat.href}>
                  <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${cat.color} p-5 cursor-pointer group hover:scale-105 transition-transform duration-200 shadow-md`}>
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{cat.icon}</div>
                    <h3 className="text-white font-bold text-sm leading-tight">{cat.label}</h3>
                    <div className="absolute -bottom-2 -end-2 w-10 h-10 bg-white/10 rounded-full" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Top Rated */}
        {topRated.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{t("home.topPlaces")}</h2>
              <Link href="/attractions" className="text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1">
                {t("common.viewAll")}
                <svg className="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {topRated.map((listing, i) => (
                <Link key={listing.id} href={`/place/${listing.id}`}>
                  <div className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-amber-200 dark:hover:border-amber-800 transition-all group">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${i === 0 ? "from-amber-400 to-orange-500" : i === 1 ? "from-blue-400 to-indigo-500" : "from-emerald-400 to-teal-500"} flex items-center justify-center text-2xl shrink-0`}>
                      {i === 0 ? "🏅" : i === 1 ? "🥈" : "🥉"}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm truncate">{getName(listing)}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{listing.city}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{listing.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{t("home.featured")}</h2>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-56 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {allFeatured.map((listing, i) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700"
                >
                  <div className="relative h-44 overflow-hidden">
                    {listing.imageUrl ? (
                      <img src={listing.imageUrl} alt={getName(listing)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"}`}>
                        <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-30">{TYPE_ICONS[listing.type]}</div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 start-3">
                      <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30">{listing.city}</span>
                    </div>
                    {listing.priceFrom && (
                      <div className="absolute top-3 start-3">
                        <span className="text-xs font-semibold bg-amber-500/90 text-white px-2.5 py-1 rounded-full">from {listing.priceFrom.toLocaleString()} DZD</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base line-clamp-1 mb-1">{getName(listing)}</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">{listing.descEn?.substring(0, 80) ?? ""}...</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                      </div>
                      <Link href={`/place/${listing.id}`} className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700">
                        {t("common.viewDetails")} →
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Hotels Section */}
        {featured.hotels.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">🏨 Top Hotels</h2>
              <Link href="/hotels" className="text-sm font-semibold text-amber-600 dark:text-amber-400">{t("common.viewAll")} →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featured.hotels.map((h, i) => (
                <Link key={h.id} href={`/place/${h.id}`}>
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all group">
                    <div className="h-32 bg-gradient-to-br from-blue-400 to-indigo-500 relative overflow-hidden">
                      {h.imageUrl && <img src={h.imageUrl} alt={getName(h)} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />}
                    </div>
                    <div className="p-3">
                      <p className="font-bold text-sm text-gray-900 dark:text-white line-clamp-1">{getName(h)}</p>
                      <p className="text-xs text-gray-500">{h.city}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-0.5">
                          <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                          <span className="text-xs font-semibold">{h.rating.toFixed(1)}</span>
                        </div>
                        {h.priceFrom && <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{h.priceFrom.toLocaleString()} DZD</span>}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Sahara Banner */}
        <section className="mb-14">
          <div className="relative rounded-3xl overflow-hidden h-72">
            <img src={saharaImg} alt="Sahara" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            <div className="absolute inset-0 flex items-center px-8 sm:px-12">
              <div className="max-w-md">
                <span className="text-amber-400 text-sm font-semibold uppercase tracking-wider mb-2 block">Featured</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 leading-tight">The Sahara Awaits</h3>
                <p className="text-white/80 text-sm mb-5 leading-relaxed">
                  Experience the world's largest hot desert — ancient rock art, towering dunes, and skies full of stars.
                </p>
                <Link href="/attractions" className="inline-flex px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold text-sm transition-all active:scale-95">
                  {t("common.viewDetails")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="mb-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">All Services</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: "🏨", label: "Hotels & Airbnb", href: "/hotels", bg: "bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800" },
              { icon: "🍽️", label: "Restaurants", href: "/restaurants", bg: "bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-800" },
              { icon: "🧭", label: "Tourist Guides", href: "/guides", bg: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800" },
              { icon: "🚗", label: "Transport", href: "/transport", bg: "bg-teal-50 dark:bg-teal-900/20 border-teal-100 dark:border-teal-800" },
              { icon: "🏛️", label: "Attractions", href: "/attractions", bg: "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800" },
              { icon: "🗺️", label: "GPS Map", href: "/map", bg: "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800" },
              { icon: "🔍", label: "Search", href: "/search", bg: "bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800" },
              { icon: "❤️", label: "Favorites", href: "/favorites", bg: "bg-pink-50 dark:bg-pink-900/20 border-pink-100 dark:border-pink-800" },
            ].map((s) => (
              <Link key={s.label} href={s.href}>
                <div className={`${s.bg} border rounded-2xl p-5 hover:scale-105 transition-transform cursor-pointer`}>
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{s.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
