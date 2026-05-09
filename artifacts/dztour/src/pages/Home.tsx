import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, useInView } from "framer-motion";
import {
  Landmark, UtensilsCrossed, Hotel, Compass, Car, Target,
  ShoppingBag, Map, Star, MapPin, ChevronRight, TrendingUp,
  BarChart2, Eye, Quote, Users, Building2, Navigation,
  Tent, Waves, Telescope, Sailboat,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";
import algiersImg from "@assets/algeria-algiers.png";
import saharaImg from "@assets/algeria-sahara.png";
import { SkeletonCard, SkeletonHotelCard, SkeletonRestaurantCard } from "@/components/SkeletonCard";

const CATEGORIES = [
  { type: "attraction", href: "/attractions", Icon: Landmark, color: "from-amber-400 to-orange-500", labelKey: "categories.attraction" },
  { type: "restaurant", href: "/restaurants", Icon: UtensilsCrossed, color: "from-rose-400 to-pink-500", labelKey: "categories.restaurant" },
  { type: "hotel", href: "/hotels", Icon: Hotel, color: "from-blue-400 to-indigo-500", labelKey: "categories.hotel" },
  { type: "guide", href: "/guides", Icon: Compass, color: "from-emerald-400 to-teal-500", labelKey: "categories.guide" },
  { type: "car_rental", href: "/transport", Icon: Car, color: "from-teal-400 to-cyan-500", labelKey: "categories.transport" },
  { type: "activity", href: "/activities", Icon: Target, color: "from-purple-400 to-violet-500", labelKey: "categories.activity" },
  { type: "shop", href: "/shops", Icon: ShoppingBag, color: "from-pink-400 to-rose-500", labelKey: "categories.shop" },
  { type: "map", href: "/map", Icon: Map, color: "from-indigo-400 to-blue-500", labelKey: "nav.map" },
];

const TESTIMONIALS = [
  { name: "Sophie Martin", role: "Travel Blogger", flag: "🇫🇷", rating: 5, text: "DzTour made my Algeria trip absolutely magical. Found hidden gems in the Sahara I'd never have discovered on my own!", avatar: "SM", color: "from-pink-400 to-rose-500" },
  { name: "James Wilson", role: "Adventure Traveler", flag: "🇬🇧", rating: 5, text: "Booking hotels and guides through DzTour was seamless. The GPS map feature is a game-changer for exploring Constantine.", avatar: "JW", color: "from-blue-400 to-indigo-500" },
  { name: "أمينة بلقاسم", role: "محبة السياحة", flag: "🇩🇿", rating: 5, text: "منصة رائعة لاكتشاف الجزائر. وجدت أفضل المطاعم والفنادق بسهولة تامة وبأسعار ممتازة.", avatar: "أب", color: "from-emerald-400 to-teal-500" },
  { name: "Karim Benali", role: "Food Enthusiast", flag: "🇩🇿", rating: 5, text: "The restaurant listings are incredible — authentic Algerian cuisine right at my fingertips. Highly recommend!", avatar: "KB", color: "from-amber-400 to-orange-500" },
];

// Real Unsplash photos for Algerian cities
const ALGERIAN_CITIES = [
  {
    name: "Algiers", ar: "الجزائر العاصمة", emoji: "🏙️", desc: "The vibrant capital",
    img: "https://images.unsplash.com/photo-1541654099895-d35cd5a572b3?w=400&q=80",
  },
  {
    name: "Oran", ar: "وهران", emoji: "🌊", desc: "City of two lions",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
  },
  {
    name: "Constantine", ar: "قسنطينة", emoji: "🌉", desc: "City of bridges",
    img: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=80",
  },
  {
    name: "Ghardaia", ar: "غرداية", emoji: "🕌", desc: "UNESCO M'Zab valley",
    img: "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=400&q=80",
  },
  {
    name: "Tlemcen", ar: "تلمسان", emoji: "🏰", desc: "Pearl of the West",
    img: "https://images.unsplash.com/photo-1585213141940-e0e34c1ed3e9?w=400&q=80",
  },
  {
    name: "Tamanrasset", ar: "تمنراست", emoji: "🏜️", desc: "Gateway to Sahara",
    img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=400&q=80",
  },
];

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

function AnimatedCounter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (1800 / 16);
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
  const [activeTesti, setActiveTesti] = useState(0);

  useEffect(() => {
    Promise.all([
      api.listings.featured(),
      api.listings.list({ page: 1, limit: 20 }),
    ]).then(([feat, all]) => {
      setFeatured(feat);
      setTopRated([...all.data].sort((a, b) => b.rating - a.rating).slice(0, 3));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setActiveTesti((p) => (p + 1) % TESTIMONIALS.length), 4500);
    return () => clearInterval(timer);
  }, []);

  const getName = (l: ApiListing) => lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;
  const allFeatured = [...featured.attractions, ...featured.hotels, ...featured.restaurants, ...featured.guides].slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[90vh] min-h-[560px] max-h-[800px] overflow-hidden">
        <div className="absolute inset-0">
          <img src={algiersImg} alt="Algeria" className="w-full h-full object-cover scale-105" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />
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
              className="inline-flex items-center gap-2 text-xs font-bold bg-amber-500/90 backdrop-blur-sm px-5 py-2 rounded-full mb-6 tracking-widest uppercase shadow-lg"
            >
              🇩🇿 {t("nav.explore")} Algeria
            </motion.span>
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black mb-5 leading-none tracking-tight">
              {t("home.hero.title")}
            </h1>
            <p className="text-base sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
              {t("home.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
              <Link href="/attractions" className="inline-flex items-center gap-2.5 px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-base transition-all shadow-2xl shadow-amber-500/40 active:scale-95">
                <Navigation className="w-5 h-5" /> {t("home.hero.cta")}
              </Link>
              <Link href="/join" className="inline-flex items-center gap-2.5 px-8 py-4 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-base border border-white/30 transition-all active:scale-95">
                <Building2 className="w-5 h-5" /> {t("home.hero.partnerCta")}
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Floating search */}
        <div className="absolute bottom-0 start-0 end-0 flex justify-center px-4">
          <Link href="/search" className="w-full max-w-2xl mb-[-28px] block">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center gap-3 hover:shadow-amber-100 dark:hover:shadow-amber-900/20 transition-all cursor-pointer group">
              <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-gray-400 dark:text-gray-500 text-sm flex-1">{t("search.placeholder")}</span>
              <span className="hidden sm:block px-4 py-1.5 bg-amber-500 group-hover:bg-amber-600 text-white text-xs font-black rounded-xl transition-colors">
                {t("nav.search")}
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 pt-14 pb-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { end: 22, suffix: "+", labelKey: "home.stats.places", Icon: MapPin, color: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" },
              { end: 8, suffix: "", labelKey: "home.stats.cities", Icon: Building2, color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
              { end: 1200, suffix: "+", labelKey: "home.stats.tourists", Icon: Users, color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" },
              { end: 48, suffix: "★", labelKey: "home.stats.rating", Icon: Star, color: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400", divisor: 10 },
            ].map((s) => (
              <div key={s.labelKey} className="p-3">
                <div className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl ${s.color} mb-2`}>
                  <s.Icon className="w-5 h-5" />
                </div>
                <div className="text-3xl sm:text-4xl font-black text-amber-500 mb-1">
                  {s.divisor
                    ? <span>{(s.end / s.divisor).toFixed(1)}{s.suffix}</span>
                    : <AnimatedCounter end={s.end} suffix={s.suffix} />
                  }
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{t(s.labelKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">

        {/* ── CATEGORIES ── */}
        <section className="mb-16">
          <div className="mb-8">
            <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-1">Browse</p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.categories")}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CATEGORIES.map((cat, i) => {
              const CatIcon = cat.Icon;
              return (
                <motion.div key={cat.type} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link href={cat.href}>
                    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${cat.color} p-4 cursor-pointer group hover:scale-105 hover:shadow-xl transition-all duration-200 shadow-md text-center`}>
                      <div className="flex justify-center mb-2">
                        <CatIcon className="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-200 drop-shadow" />
                      </div>
                      <h3 className="text-white font-black text-xs leading-tight">{t(cat.labelKey)}</h3>
                      <div className="absolute -bottom-3 -end-3 w-12 h-12 bg-white/10 rounded-full" />
                      <div className="absolute -top-3 -start-3 w-8 h-8 bg-white/10 rounded-full" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── TOP RATED ── */}
        {(loading || topRated.length > 0) && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-1">Best of Algeria</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.topPlaces")}</h2>
              </div>
              <Link href="/search" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {loading
                ? [...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 animate-pulse">
                      <div className="w-16 h-16 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-3/4" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-1/2" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-2/3" />
                      </div>
                    </div>
                  ))
                : topRated.map((listing, i) => (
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
                          <h4 className="font-black text-gray-900 dark:text-white text-sm truncate group-hover:text-amber-600 transition-colors">{getName(listing)}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{listing.city}</p>
                          <div className="flex items-center gap-1 mt-1.5">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{listing.rating.toFixed(1)}</span>
                            <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  ))
              }
            </div>
          </section>
        )}

        {/* ── FEATURED DESTINATIONS ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-1">Must Visit</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.featured")}</h2>
            </div>
            <Link href="/attractions" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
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
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                        />
                      ) : (
                        <div className={`absolute inset-0 bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"} flex items-center justify-center`}>
                          <span className="text-6xl opacity-25">🏛️</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute top-3 start-3 flex gap-1.5">
                        {listing.priceFrom && (
                          <span className="text-xs font-black bg-amber-500/95 text-white px-2.5 py-1 rounded-full">
                            {t("common.from")} {listing.priceFrom.toLocaleString()} {t("common.dzd")}
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 start-3">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-black/30 backdrop-blur-sm text-white px-2.5 py-1 rounded-full">
                          <MapPin className="w-3 h-3" />{listing.city}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-black text-gray-900 dark:text-white text-base line-clamp-1 mb-1 group-hover:text-amber-600 transition-colors">{getName(listing)}</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">{listing.descEn?.substring(0, 85)}...</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{listing.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({listing.reviewCount})</span>
                        </div>
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400 group-hover:underline flex items-center gap-1">
                          {t("common.viewDetails")} <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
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
        {(loading || featured.hotels.length > 0) && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Accommodations</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Hotel className="w-7 h-7 text-blue-500" />{t("home.topHotels")}</h2>
              </div>
              <Link href="/hotels" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {loading
                ? [...Array(4)].map((_, i) => <SkeletonHotelCard key={i} />)
                : featured.hotels.slice(0, 4).map((h, i) => (
                    <Link key={h.id} href={`/place/${h.id}`}>
                      <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
                      >
                        <div className="h-36 bg-gradient-to-br from-blue-400 to-indigo-500 relative overflow-hidden">
                          {h.imageUrl && (
                            <img
                              src={h.imageUrl}
                              alt={getName(h)}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          {h.priceFrom && (
                            <div className="absolute bottom-2 end-2">
                              <span className="text-xs font-black bg-amber-500 text-white px-2 py-0.5 rounded-full">
                                {h.priceFrom.toLocaleString()} {t("common.dzd")}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="font-black text-sm text-gray-900 dark:text-white line-clamp-1 group-hover:text-amber-600 transition-colors">{getName(h)}</p>
                          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{h.city}</p>
                          <div className="flex items-center gap-0.5 mt-2">
                            {[...Array(5)].map((_, j) => (
                              <Star key={j} className={`w-3 h-3 ${j < Math.round(h.rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200 dark:fill-gray-600 dark:text-gray-600"}`} />
                            ))}
                            <span className="text-xs font-bold text-gray-600 dark:text-gray-300 ms-1">{h.rating.toFixed(1)}</span>
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  ))
              }
            </div>
          </section>
        )}

        {/* ── CITIES ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-1">Discover</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.popularCities")}</h2>
            </div>
            <Link href="/map" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("nav.map")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ALGERIAN_CITIES.map((city, i) => (
              <Link key={city.name} href={`/search?city=${city.name}`}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
                >
                  <div className="relative h-32 bg-gradient-to-br from-gray-300 to-gray-400 overflow-hidden">
                    <img
                      src={city.img}
                      alt={city.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-0 start-0 end-0 p-2.5">
                      <p className="font-black text-white text-sm">{city.name}</p>
                      <p className="text-xs text-amber-300 font-medium">{city.ar}</p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 border-x border-b border-gray-100 dark:border-gray-700 rounded-b-2xl px-3 py-2">
                    <p className="text-xs text-gray-400 leading-tight">{city.desc}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── SAHARA BANNER ── */}
        <section className="mb-16">
          <div className="relative rounded-3xl overflow-hidden h-80 sm:h-96">
            <img src={saharaImg} alt="Sahara Desert" className="w-full h-full object-cover scale-105" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
            <div className="absolute inset-0 flex items-center px-8 sm:px-14">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-black uppercase tracking-widest bg-amber-400/10 px-3 py-1.5 rounded-full border border-amber-400/30 mb-4">
                  ✨ {t("home.sahara.badge")}
                </span>
                <h3 className="text-3xl sm:text-5xl font-black text-white mb-4 leading-tight">{t("home.sahara.title")}</h3>
                <p className="text-white/75 text-sm mb-6 leading-relaxed max-w-sm">{t("home.sahara.desc")}</p>
                <div className="flex gap-3 flex-wrap">
                  <Link href="/attractions" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-black text-sm transition-all active:scale-95">
                    <Tent className="w-4 h-4" /> {t("home.sahara.btn1")}
                  </Link>
                  <Link href="/guides" className="inline-flex items-center gap-2 px-6 py-3 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-xl font-black text-sm border border-white/30 transition-all active:scale-95">
                    <Compass className="w-4 h-4" /> {t("home.sahara.btn2")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── RESTAURANTS ── */}
        {(loading || featured.restaurants.length > 0) && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-black text-rose-600 uppercase tracking-widest mb-1">Cuisine</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2"><UtensilsCrossed className="w-7 h-7 text-rose-500" />{t("home.topRestaurants")}</h2>
              </div>
              <Link href="/restaurants" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loading
                ? [...Array(4)].map((_, i) => <SkeletonRestaurantCard key={i} />)
                : featured.restaurants.slice(0, 4).map((r, i) => (
                    <Link key={r.id} href={`/place/${r.id}`}>
                      <motion.div
                        initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex gap-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 hover:shadow-lg hover:border-rose-200 dark:hover:border-rose-800 transition-all group cursor-pointer"
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-rose-400 to-pink-500">
                          {r.imageUrl && (
                            <img
                              src={r.imageUrl}
                              alt={getName(r)}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-rose-600 transition-colors">{getName(r)}</h4>
                          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{r.city}</p>
                          <p className="text-xs text-gray-400 line-clamp-1 mt-1">{r.descEn?.substring(0, 60)}...</p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-0.5">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{r.rating.toFixed(1)}</span>
                            </div>
                            {r.priceFrom && <span className="text-xs font-black text-rose-600 dark:text-rose-400">{r.priceFrom.toLocaleString()} {t("common.dzd")}</span>}
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  ))
              }
            </div>
          </section>
        )}

        {/* ── ACTIVITIES ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-purple-600 uppercase tracking-widest mb-1">Things To Do</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Target className="w-7 h-7 text-purple-500" />{t("home.activities")}</h2>
            </div>
            <Link href="/activities" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { Icon: Compass, img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=400&q=75", title: "Camel Trekking", city: "Tamanrasset", price: "2,500", color: "from-yellow-400 to-amber-500" },
              { Icon: ShoppingBag, img: "https://images.unsplash.com/photo-1555529902-5261145633bf?w=400&q=75", title: "Pottery Workshop", city: "Ghardaia", price: "800", color: "from-amber-400 to-orange-500" },
              { Icon: Waves, img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=75", title: "Snorkeling", city: "Bejaia", price: "3,200", color: "from-cyan-400 to-blue-500" },
              { Icon: Telescope, img: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400&q=75", title: "Stargazing Night", city: "Tamanrasset", price: "1,200", color: "from-indigo-500 to-blue-600" },
            ].map((act, i) => (
              <Link key={act.title} href="/activities">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="group cursor-pointer">
                  <div className={`relative h-36 rounded-2xl bg-gradient-to-br ${act.color} overflow-hidden mb-3 group-hover:shadow-xl transition-all duration-300 shadow-md`}>
                    <img
                      src={act.img}
                      alt={act.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out opacity-80"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-3 start-3">
                      <act.Icon className="w-6 h-6 text-white drop-shadow" />
                    </div>
                    <div className="absolute bottom-2 end-2">
                      <span className="text-xs font-black bg-black/40 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">
                        {act.price} {t("common.dzd")}
                      </span>
                    </div>
                  </div>
                  <h4 className="font-black text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-purple-600 transition-colors">{act.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{act.city}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── SHOPS ── */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-pink-600 uppercase tracking-widest mb-1">Shopping</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2"><ShoppingBag className="w-7 h-7 text-pink-500" />{t("home.shops")}</h2>
            </div>
            <Link href="/shops" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { Icon: ShoppingBag, title: "Kabyle Pottery & Crafts", city: "Tizi Ouzou", desc: "Hand-painted traditional pottery and Berber jewelry", tag: "Handicrafts", color: "from-amber-400 to-orange-500", iconBg: "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" },
              { Icon: Sailboat, title: "Tlemcen Silk Weaving", city: "Tlemcen", desc: "Authentic hand-woven silk textiles and traditional garments", tag: "Textiles", color: "from-fuchsia-400 to-purple-500", iconBg: "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" },
              { Icon: Tent, title: "Saharan Spice Market", city: "Ghardaia", desc: "Aromatic spices, dates, and desert herbs from M'Zab", tag: "Food & Spices", color: "from-green-400 to-emerald-500", iconBg: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" },
            ].map((shop, i) => (
              <Link key={shop.title} href="/shops">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
                >
                  <div className={`w-12 h-12 ${shop.iconBg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm border border-current/10`}>
                    <shop.Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-black text-pink-600 bg-pink-50 dark:bg-pink-900/20 px-2.5 py-1 rounded-full">{shop.tag}</span>
                  <h4 className="font-black text-gray-900 dark:text-white text-sm mt-2 mb-1 group-hover:text-pink-600 transition-colors">{shop.title}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">{shop.desc}</p>
                  <p className="text-xs text-gray-400 mt-2 flex items-center gap-1"><MapPin className="w-3 h-3" />{shop.city}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-2">{t("home.testimonialsSubtitle")}</p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.testimonials")}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TESTIMONIALS.map((testimonial, i) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`bg-white dark:bg-gray-800 rounded-2xl border p-5 transition-all duration-300 ${
                  activeTesti === i
                    ? "border-amber-300 dark:border-amber-700 shadow-xl shadow-amber-100 dark:shadow-amber-900/20 -translate-y-1"
                    : "border-gray-100 dark:border-gray-700 hover:shadow-lg"
                }`}
              >
                <Quote className="w-6 h-6 text-amber-300 mb-3" />
                <div className="flex items-center gap-0.5 mb-3">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4 line-clamp-3">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${testimonial.color} flex items-center justify-center text-white text-xs font-black shrink-0`}>
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-black text-gray-900 dark:text-white text-sm">{testimonial.name} {testimonial.flag}</p>
                    <p className="text-xs text-gray-400">{testimonial.role}</p>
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
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 sm:p-14">
            <div className="absolute top-0 end-0 w-64 h-64 bg-amber-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 start-0 w-48 h-48 bg-amber-500/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative text-center max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-2 text-xs font-black text-amber-400 bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/30 mb-5 tracking-widest uppercase">
                <TrendingUp className="w-3.5 h-3.5" /> {t("home.partnerCta.badge")}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 leading-tight">{t("home.partnerCta.title")}</h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-8 max-w-xl mx-auto">{t("home.partnerCta.subtitle")}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/join" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-black transition-all shadow-lg shadow-amber-500/30 active:scale-95">
                  <Building2 className="w-5 h-5" /> {t("home.partnerCta.btn1")}
                </Link>
                <Link href="/register" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-black border border-white/20 transition-all active:scale-95">
                  <Users className="w-5 h-5" /> {t("home.partnerCta.btn2")}
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/10">
                {[
                  { icon: <Eye className="w-5 h-5 text-amber-400 mx-auto" />, labelKey: "home.partnerCta.feature1", descKey: "home.partnerCta.feature1desc" },
                  { icon: <TrendingUp className="w-5 h-5 text-amber-400 mx-auto" />, labelKey: "home.partnerCta.feature2", descKey: "home.partnerCta.feature2desc" },
                  { icon: <BarChart2 className="w-5 h-5 text-amber-400 mx-auto" />, labelKey: "home.partnerCta.feature3", descKey: "home.partnerCta.feature3desc" },
                ].map((f) => (
                  <div key={f.labelKey} className="text-center">
                    <div className="mb-1.5">{f.icon}</div>
                    <p className="text-white font-black text-sm">{t(f.labelKey)}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{t(f.descKey)}</p>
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
