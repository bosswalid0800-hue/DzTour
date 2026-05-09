import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, useInView } from "framer-motion";
import { api, type ApiListing } from "@/lib/api";
import algiersImg from "@assets/algeria-algiers.png";
import saharaImg from "@assets/algeria-sahara.png";

const CATEGORIES = [
  { type: "attraction", href: "/attractions", icon: "🏛️", color: "from-amber-400 to-orange-500", label: "Attractions", count: "8+" },
  { type: "restaurant", href: "/restaurants", icon: "🍽️", color: "from-rose-400 to-pink-500", label: "Restaurants", count: "4+" },
  { type: "hotel", href: "/hotels", icon: "🏨", color: "from-blue-400 to-indigo-500", label: "Hotels", count: "5+" },
  { type: "guide", href: "/guides", icon: "🧭", color: "from-emerald-400 to-teal-500", label: "Guides", count: "2+" },
  { type: "car_rental", href: "/transport", icon: "🚗", color: "from-teal-400 to-cyan-500", label: "Car Rental", count: "3+" },
  { type: "taxi", href: "/transport", icon: "🚕", color: "from-yellow-400 to-amber-500", label: "Taxi", count: "5+" },
  { type: "activity", href: "/activities", icon: "🎯", color: "from-purple-400 to-violet-500", label: "Activities", count: "10+" },
  { type: "shop", href: "/shops", icon: "🛍️", color: "from-pink-400 to-rose-500", label: "Shops", count: "20+" },
];

const TESTIMONIALS = [
  { name: "Sophie Martin", role: "Travel Blogger", flag: "🇫🇷", rating: 5, text: "DzTour made my Algeria trip absolutely magical. Found hidden gems in the Sahara I'd never have discovered on my own!", avatar: "SM" },
  { name: "James Wilson", role: "Adventure Traveler", flag: "🇬🇧", rating: 5, text: "Booking hotels and guides through DzTour was seamless. The GPS map feature is a game-changer for exploring Constantine.", avatar: "JW" },
  { name: "أمينة بلقاسم", role: "محبة السياحة", flag: "🇩🇿", rating: 5, text: "منصة رائعة لاكتشاف الجزائر. وجدت أفضل المطاعم والفنادق بسهولة تامة وبأسعار ممتازة.", avatar: "أب" },
  { name: "Karim Benali", role: "Food Enthusiast", flag: "🇩🇿", rating: 5, text: "The restaurant listings are incredible — authentic Algerian cuisine right at my fingertips. Highly recommend DzTour!", avatar: "KB" },
];

const ALGERIAN_CITIES = [
  { name: "Algiers", ar: "الجزائر", icon: "🏙️", desc: "The vibrant capital" },
  { name: "Oran", ar: "وهران", icon: "🌊", desc: "City of two lions" },
  { name: "Constantine", ar: "قسنطينة", icon: "🌉", desc: "City of bridges" },
  { name: "Ghardaia", ar: "غرداية", icon: "🕌", desc: "UNESCO M'Zab valley" },
  { name: "Tlemcen", ar: "تلمسان", icon: "🏰", desc: "Pearl of the West" },
  { name: "Tamanrasset", ar: "تمنراست", icon: "🏜️", desc: "Gateway to Sahara" },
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
const TYPE_ICONS: Record<string, string> = {
  attraction: "🏛️", restaurant: "🍽️", hotel: "🏨",
  guide: "🧭", car_rental: "🚗", taxi: "🚕", airbnb: "🏠", emergency: "🚑",
};

function AnimatedCounter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1800;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [featured, setFeatured] = useState<{
    hotels: ApiListing[]; restaurants: ApiListing[];
    attractions: ApiListing[]; guides: ApiListing[];
  }>({ hotels: [], restaurants: [], attractions: [], guides: [] });
  const [topRated, setTopRated] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState("");
  const [activeTesti, setActiveTesti] = useState(0);

  useEffect(() => {
    Promise.all([
      api.listings.featured(),
      api.listings.list({ page: 1, limit: 20 }),
    ]).then(([feat, all]) => {
      setFeatured(feat);
      const sorted = [...all.data].sort((a, b) => b.rating - a.rating).slice(0, 3);
      setTopRated(sorted);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveTesti((p) => (p + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const getName = (l: ApiListing) => lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;
  const allFeatured = [...featured.attractions, ...featured.hotels, ...featured.restaurants, ...featured.guides].slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[90vh] min-h-[560px] overflow-hidden">
        <div className="absolute inset-0">
          <img src={algiersImg} alt="Algeria" className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80" />
        </div>

        <div className="relative h-full flex flex-col items-center justify-center px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="max-w-4xl mx-auto"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 text-xs font-bold bg-amber-500/90 backdrop-blur-sm px-4 py-2 rounded-full mb-6 tracking-widest uppercase shadow-lg"
            >
              🇩🇿 Algeria Tourism Super-App
            </motion.span>
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black mb-5 leading-none tracking-tight">
              {t("home.hero.title")}
            </h1>
            <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
              {t("home.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
              <Link href="/attractions" className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-bold text-base transition-all shadow-2xl shadow-amber-500/40 hover:shadow-amber-500/60 active:scale-95">
                🗺️ {t("home.hero.cta")}
              </Link>
              <Link href="/join" className="px-8 py-4 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-bold text-base border border-white/30 transition-all active:scale-95">
                🏢 Become a Partner
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Floating search bar */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-center px-4">
          <Link href={`/search${searchQ ? `?q=${searchQ}` : ""}`} className="w-full max-w-2xl mb-[-28px]">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center gap-3 hover:shadow-amber-100 dark:hover:shadow-amber-900/20 transition-all cursor-pointer group">
              <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-gray-400 dark:text-gray-500 text-sm flex-1">{t("search.placeholder")}</span>
              <span className="hidden sm:block px-3 py-1.5 bg-amber-500 group-hover:bg-amber-600 text-white text-xs font-bold rounded-lg transition-colors">Search</span>
            </div>
          </Link>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 pt-14 pb-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { end: 22, suffix: "+", label: "Listed Places", icon: "📍" },
              { end: 8, suffix: "", label: "Algerian Cities", icon: "🏙️" },
              { end: 1200, suffix: "+", label: "Happy Tourists", icon: "😊" },
              { end: 4, suffix: ".8★", label: "Average Rating", icon: "⭐" },
            ].map((s) => (
              <div key={s.label} className="p-4">
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="text-3xl sm:text-4xl font-black text-amber-500 mb-1">
                  <AnimatedCounter end={s.end} suffix={s.suffix} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">

        {/* ── CATEGORIES ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">Browse</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.categories")}</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={cat.href}>
                  <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${cat.color} p-4 cursor-pointer group hover:scale-105 hover:shadow-xl transition-all duration-200 shadow-md text-center`}>
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">{cat.icon}</div>
                    <h3 className="text-white font-bold text-xs leading-tight">{cat.label}</h3>
                    <p className="text-white/70 text-[10px] mt-0.5">{cat.count}</p>
                    <div className="absolute -bottom-3 -end-3 w-12 h-12 bg-white/10 rounded-full" />
                    <div className="absolute -top-3 -start-3 w-8 h-8 bg-white/10 rounded-full" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── TOP RATED ── */}
        {topRated.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">Best of Algeria</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.topPlaces")}</h2>
              </div>
              <Link href="/search" className="text-sm font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1">
                {t("common.viewAll")} <span className="rtl:rotate-180">→</span>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {topRated.map((listing, i) => (
                <Link key={listing.id} href={`/place/${listing.id}`}>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-amber-200 dark:hover:border-amber-800 transition-all group cursor-pointer"
                  >
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${i === 0 ? "from-amber-400 to-orange-500" : i === 1 ? "from-blue-400 to-indigo-500" : "from-emerald-400 to-teal-500"} flex items-center justify-center text-2xl shrink-0 shadow-md`}>
                      {i === 0 ? "🏅" : i === 1 ? "🥈" : "🥉"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm truncate group-hover:text-amber-600 transition-colors">{getName(listing)}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{listing.city}</p>
                      <div className="flex items-center gap-1 mt-1.5">
                        {"★★★★★".split("").slice(0, Math.round(listing.rating)).map((s, j) => (
                          <svg key={j} className="w-3 h-3 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                        ))}
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 ms-1">{listing.rating.toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── FEATURED DESTINATIONS ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">Must Visit</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.featured")}</h2>
            </div>
            <Link href="/attractions" className="text-sm font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1">
              {t("common.viewAll")} →
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {allFeatured.map((listing, i) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 dark:border-gray-700"
                >
                  <Link href={`/place/${listing.id}`}>
                    <div className="relative h-48 overflow-hidden">
                      {listing.imageUrl ? (
                        <img
                          src={listing.imageUrl}
                          alt={getName(listing)}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"}`}>
                          <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-25">{TYPE_ICONS[listing.type]}</div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute top-3 start-3 flex gap-2">
                        {listing.priceFrom && (
                          <span className="text-xs font-bold bg-amber-500/95 text-white px-2.5 py-1 rounded-full shadow">
                            from {listing.priceFrom.toLocaleString()} DZD
                          </span>
                        )}
                        <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/30 capitalize">
                          {listing.type.replace("_", " ")}
                        </span>
                      </div>
                      <div className="absolute bottom-3 start-3">
                        <span className="text-xs font-semibold bg-black/40 backdrop-blur-sm text-white px-2.5 py-1 rounded-full">📍 {listing.city}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base line-clamp-1 mb-1 group-hover:text-amber-600 transition-colors">{getName(listing)}</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">
                        {listing.descEn?.substring(0, 90) ?? ""}...
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                        </div>
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400 group-hover:underline">
                          {t("common.viewDetails")} →
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* ── TOP HOTELS ── */}
        {featured.hotels.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Accommodations</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">🏨 Top Hotels</h2>
              </div>
              <Link href="/hotels" className="text-sm font-bold text-amber-600 dark:text-amber-400">{t("common.viewAll")} →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featured.hotels.slice(0, 4).map((h, i) => (
                <Link key={h.id} href={`/place/${h.id}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
                  >
                    <div className="h-36 bg-gradient-to-br from-blue-400 to-indigo-500 relative overflow-hidden">
                      {h.imageUrl && <img src={h.imageUrl} alt={getName(h)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      {h.priceFrom && (
                        <div className="absolute bottom-2 end-2">
                          <span className="text-xs font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                            {h.priceFrom.toLocaleString()} DZD
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="font-bold text-sm text-gray-900 dark:text-white line-clamp-1 group-hover:text-amber-600 transition-colors">{getName(h)}</p>
                      <p className="text-xs text-gray-500 mt-0.5">📍 {h.city}</p>
                      <div className="flex items-center gap-0.5 mt-2">
                        {[...Array(5)].map((_, j) => (
                          <svg key={j} className={`w-3 h-3 ${j < Math.round(h.rating) ? "fill-amber-400" : "fill-gray-200 dark:fill-gray-600"}`} viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                        ))}
                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 ms-1">{h.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── ALGERIAN CITIES ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Discover</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Popular Cities</h2>
            </div>
            <Link href="/map" className="text-sm font-bold text-amber-600 dark:text-amber-400">View Map →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ALGERIAN_CITIES.map((city, i) => (
              <Link key={city.name} href={`/search?city=${city.name}`}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 text-center hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
                >
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{city.icon}</div>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{city.name}</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-0.5">{city.ar}</p>
                  <p className="text-xs text-gray-400 mt-1 leading-tight">{city.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── SAHARA BANNER ── */}
        <section className="mb-16">
          <div className="relative rounded-3xl overflow-hidden h-80">
            <img src={saharaImg} alt="Sahara" className="w-full h-full object-cover scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
            <div className="absolute inset-0 flex items-center px-8 sm:px-14">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-widest mb-3 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                  ✨ Featured Experience
                </span>
                <h3 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
                  The Sahara<br />Awaits You
                </h3>
                <p className="text-white/75 text-sm mb-6 leading-relaxed max-w-sm">
                  Experience the world's largest hot desert — ancient Tuareg culture, towering golden dunes, and skies ablaze with stars.
                </p>
                <div className="flex gap-3">
                  <Link href="/attractions" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-all shadow-lg active:scale-95">
                    🏜️ Explore Sahara
                  </Link>
                  <Link href="/guides" className="inline-flex items-center gap-2 px-6 py-3 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-xl font-bold text-sm border border-white/30 transition-all active:scale-95">
                    🧭 Find a Guide
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── RESTAURANTS ── */}
        {featured.restaurants.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold text-rose-600 uppercase tracking-widest mb-1">Cuisine</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">🍽️ Popular Restaurants</h2>
              </div>
              <Link href="/restaurants" className="text-sm font-bold text-amber-600 dark:text-amber-400">{t("common.viewAll")} →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {featured.restaurants.slice(0, 4).map((r, i) => (
                <Link key={r.id} href={`/place/${r.id}`}>
                  <motion.div
                    initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex gap-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 hover:shadow-lg hover:border-rose-200 dark:hover:border-rose-800 transition-all group cursor-pointer"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-rose-400 to-pink-500">
                      {r.imageUrl && <img src={r.imageUrl} alt={getName(r)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-rose-600 transition-colors">{getName(r)}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">📍 {r.city}</p>
                      <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">{r.descEn?.substring(0, 60)}...</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-0.5">
                          <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{r.rating.toFixed(1)}</span>
                        </div>
                        {r.priceFrom && <span className="text-xs font-bold text-rose-600 dark:text-rose-400">{r.priceFrom.toLocaleString()} DZD</span>}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── ACTIVITIES & EVENTS ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold text-purple-600 uppercase tracking-widest mb-1">Things To Do</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">🎯 Activities & Events</h2>
            </div>
            <Link href="/activities" className="text-sm font-bold text-amber-600 dark:text-amber-400">{t("common.viewAll")} →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: "🏺", title: "Traditional Pottery", city: "Ghardaia", price: "800", color: "from-amber-400 to-orange-500" },
              { icon: "🐪", title: "Camel Trekking", city: "Tamanrasset", price: "2,500", color: "from-yellow-400 to-amber-500" },
              { icon: "🤿", title: "Snorkeling & Diving", city: "Bejaia", price: "3,200", color: "from-cyan-400 to-blue-500" },
              { icon: "🎭", title: "Cultural Festival", city: "Algiers", price: "Free", color: "from-purple-400 to-violet-500" },
            ].map((act, i) => (
              <Link key={act.title} href="/activities">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="group cursor-pointer"
                >
                  <div className={`relative h-36 rounded-2xl bg-gradient-to-br ${act.color} overflow-hidden mb-3 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shadow-md`}>
                    <span className="text-5xl group-hover:scale-110 transition-transform duration-200 drop-shadow-lg">{act.icon}</span>
                    <div className="absolute bottom-2 end-2">
                      <span className="text-xs font-bold bg-black/30 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">
                        {act.price === "Free" ? "Free" : `${act.price} DZD`}
                      </span>
                    </div>
                  </div>
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-purple-600 transition-colors">{act.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">📍 {act.city}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── LOCAL SHOPS ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold text-pink-600 uppercase tracking-widest mb-1">Shopping</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">🛍️ Local Shops & Artisans</h2>
            </div>
            <Link href="/shops" className="text-sm font-bold text-amber-600 dark:text-amber-400">{t("common.viewAll")} →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { icon: "🏺", title: "Kabyle Pottery & Crafts", city: "Tizi Ouzou", desc: "Hand-painted traditional pottery and Berber jewelry from local artisans", tag: "Handicrafts" },
              { icon: "🧵", title: "Tlemcen Silk Weaving", city: "Tlemcen", desc: "Authentic hand-woven silk textiles and traditional Algerian garments", tag: "Textiles" },
              { icon: "🌿", title: "Saharan Spice Market", city: "Ghardaia", desc: "Aromatic spices, dates, and desert herbs from the M'Zab region", tag: "Food & Spices" },
            ].map((shop, i) => (
              <Link key={shop.title} href="/shops">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-rose-500 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                    {shop.icon}
                  </div>
                  <span className="text-xs font-bold text-pink-600 bg-pink-50 dark:bg-pink-900/20 px-2 py-0.5 rounded-full">{shop.tag}</span>
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm mt-2 mb-1 group-hover:text-pink-600 transition-colors">{shop.title}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">{shop.desc}</p>
                  <p className="text-xs text-gray-400 mt-2">📍 {shop.city}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-2">What Travelers Say</p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Loved by Tourists Worldwide</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`bg-white dark:bg-gray-800 rounded-2xl border p-5 transition-all duration-300 ${
                  activeTesti === i
                    ? "border-amber-300 dark:border-amber-700 shadow-xl shadow-amber-100 dark:shadow-amber-900/20 -translate-y-1"
                    : "border-gray-100 dark:border-gray-700 hover:shadow-lg"
                }`}
              >
                <div className="flex items-center gap-0.5 mb-3">
                  {[...Array(t.rating)].map((_, j) => (
                    <svg key={j} className="w-4 h-4 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4 line-clamp-3">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{t.name} {t.flag}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-center gap-2 mt-6">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTesti(i)}
                className={`h-2 rounded-full transition-all ${activeTesti === i ? "w-6 bg-amber-500" : "w-2 bg-gray-300 dark:bg-gray-600"}`}
              />
            ))}
          </div>
        </section>

        {/* ── PARTNER CTA ── */}
        <section className="mb-16">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 p-8 sm:p-14">
            <div className="absolute top-0 end-0 w-64 h-64 bg-amber-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 start-0 w-48 h-48 bg-amber-500/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative text-center max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/30 mb-5">
                🚀 Grow Your Business
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 leading-tight">
                List Your Business on DzTour
              </h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-8 max-w-xl mx-auto">
                Join hundreds of Algerian businesses reaching thousands of tourists. Hotels, restaurants, guides, car rentals — grow your revenue with DzTour's partner platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/join" className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-base transition-all shadow-lg shadow-amber-500/30 active:scale-95">
                  🏢 Become a Partner
                </Link>
                <Link href="/register" className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-base border border-white/20 transition-all active:scale-95">
                  👤 Create Account
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/10">
                {[
                  { icon: "📈", label: "More Visibility", desc: "Reach 1,000+ tourists monthly" },
                  { icon: "💰", label: "More Revenue", desc: "Manage bookings & payments" },
                  { icon: "📊", label: "Analytics", desc: "Track your performance" },
                ].map((f) => (
                  <div key={f.label} className="text-center">
                    <div className="text-2xl mb-1.5">{f.icon}</div>
                    <p className="text-white font-bold text-sm">{f.label}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
