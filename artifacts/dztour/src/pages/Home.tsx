import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, useInView } from "framer-motion";
import {
  Landmark, UtensilsCrossed, Hotel, Compass, Car, Target,
  ShoppingBag, Map, Star, MapPin, ChevronRight, TrendingUp,
  BarChart2, Eye, Quote, Users, Building2, Navigation,
  Tent, Waves, Telescope, Sailboat, Wifi, Wind, Coffee,
  Camera, Anchor, Sun, Shield, Award,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";
import algiersImg from "@assets/algeria-algiers.png";
import saharaImg from "@assets/algeria-sahara.png";
import { SkeletonCard, SkeletonHotelCard, SkeletonRestaurantCard } from "@/components/SkeletonCard";

/* ─── Static curated data ──────────────────────────────────────── */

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

// Tipaza gallery images — hero photo first
const TIPAZA_GALLERY = [
  { img: `${import.meta.env.BASE_URL}tipaza-hero.jpg`, label: "tipazaRuins", Icon: Landmark },
  { img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80", label: "tipazaBeach", Icon: Waves },
  { img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80", label: "tipazaFood", Icon: UtensilsCrossed },
  { img: "https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=600&q=80", label: "tipazaSunset", Icon: Sun },
];

// Featured destinations (static — Tipaza first)
const FEATURED_DESTINATIONS = [
  {
    name: "Tipaza", ar: "تيبازة", fr: "Tipaza",
    desc: "Roman ruins by the Mediterranean — UNESCO World Heritage",
    descAr: "آثار رومانية على البحر الأبيض المتوسط — تراث عالمي لليونسكو",
    descFr: "Ruines romaines au bord de la Méditerranée — Patrimoine Mondial UNESCO",
    img: `${import.meta.env.BASE_URL}tipaza-hero.jpg`,
    badge: "🏛️ UNESCO",
    color: "from-blue-600 to-cyan-500",
    href: "/tipaza",
    large: true,
  },
  {
    name: "Algiers", ar: "الجزائر العاصمة", fr: "Alger",
    desc: "The vibrant capital — Casbah & Bay",
    descAr: "العاصمة النابضة — القصبة والخليج",
    descFr: "La capitale vibrante — Casbah & Baie",
    img: `${import.meta.env.BASE_URL}algiers-hero.jpg`,
    badge: "🏙️ Capital",
    color: "from-amber-500 to-orange-500",
    href: "/algiers",
    large: false,
  },
  {
    name: "Oran", ar: "وهران", fr: "Oran",
    desc: "City of two lions — coastal gem",
    descAr: "مدينة الأسدين — جوهرة ساحلية",
    descFr: "Ville des deux lions — joyau côtier",
    img: `${import.meta.env.BASE_URL}oran-hero.jpg`,
    badge: "🌊 Coastal",
    color: "from-teal-500 to-cyan-500",
    href: "/oran",
    large: false,
  },
  {
    name: "Constantine", ar: "قسنطينة", fr: "Constantine",
    desc: "The city of bridges & gorges",
    descAr: "مدينة الجسور والمنحدرات",
    descFr: "La ville des ponts et des gorges",
    img: `${import.meta.env.BASE_URL}constantine-hero.jpg`,
    badge: "🌉 Bridges",
    color: "from-violet-500 to-purple-600",
    href: "/constantine",
    large: false,
  },
  {
    name: "Ghardaia", ar: "غرداية", fr: "Ghardaïa",
    desc: "UNESCO M'Zab Valley — desert oasis",
    descAr: "وادي ميزاب لليونسكو — واحة صحراوية",
    descFr: "Vallée du M'Zab — oasis du désert",
    img: `${import.meta.env.BASE_URL}ghardaia-hero.jpg`,
    badge: "🕌 UNESCO",
    color: "from-rose-500 to-pink-600",
    href: "/ghardaia",
    large: false,
  },
  {
    name: "Sahara", ar: "الصحراء الكبرى", fr: "Sahara",
    desc: "Golden dunes — ultimate adventure",
    descAr: "الكثبان الذهبية — مغامرة لا تُنسى",
    descFr: "Dunes dorées — aventure ultime",
    img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    badge: "🏜️ Desert",
    color: "from-yellow-500 to-amber-600",
    href: "/search?city=Tamanrasset",
    large: false,
  },
];

// Curated hotel images (used as fallback by index)
const HOTEL_IMGS = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&q=80",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&q=80",
];

const HOTEL_AMENITIES = [
  [Wifi, Waves, Car],
  [Wifi, Coffee, Wind],
  [Waves, Wifi, Car],
  [Wifi, Wind, Coffee],
];

// Updated cities — Tipaza first, all with dedicated page hrefs where available
const ALGERIAN_CITIES = [
  {
    name: "Tipaza", ar: "تيبازة", emoji: "🏛️", desc: "Roman ruins & beaches",
    img: `${import.meta.env.BASE_URL}tipaza-hero.jpg`,
    places: "12+", highlight: true, grad: "from-cyan-700 to-blue-900",
    href: "/tipaza",
  },
  {
    name: "Algiers", ar: "الجزائر", emoji: "🏙️", desc: "The vibrant capital",
    img: `${import.meta.env.BASE_URL}algiers-hero.jpg`,
    places: "38+", grad: "from-amber-700 to-orange-900",
    href: "/algiers",
  },
  {
    name: "Oran", ar: "وهران", emoji: "🌊", desc: "City of two lions",
    img: `${import.meta.env.BASE_URL}oran-hero.jpg`,
    places: "24+", grad: "from-teal-700 to-cyan-900",
    href: "/oran",
  },
  {
    name: "Constantine", ar: "قسنطينة", emoji: "🌉", desc: "City of bridges",
    img: `${import.meta.env.BASE_URL}constantine-hero.jpg`,
    places: "18+", grad: "from-violet-700 to-purple-900",
    href: "/constantine",
  },
  {
    name: "Ghardaia", ar: "غرداية", emoji: "🕌", desc: "UNESCO M'Zab valley",
    img: `${import.meta.env.BASE_URL}ghardaia-hero.jpg`,
    places: "15+", grad: "from-rose-700 to-pink-900",
    href: "/ghardaia",
  },
  {
    name: "Tamanrasset", ar: "تمنراست", emoji: "🏜️", desc: "Gateway to Sahara",
    img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    places: "9+", grad: "from-yellow-700 to-amber-900",
    href: "/search?city=Tamanrasset",
  },
];

const TESTIMONIALS = [
  { name: "Sophie Martin", role: "Travel Blogger", flag: "🇫🇷", rating: 5, text: "DzTour made my Algeria trip absolutely magical. Found hidden gems in the Sahara I'd never have discovered on my own!", avatar: "SM", color: "from-pink-400 to-rose-500" },
  { name: "James Wilson", role: "Adventure Traveler", flag: "🇬🇧", rating: 5, text: "Booking hotels and guides through DzTour was seamless. The GPS map feature is a game-changer for exploring Constantine.", avatar: "JW", color: "from-blue-400 to-indigo-500" },
  { name: "أمينة بلقاسم", role: "محبة السياحة", flag: "🇩🇿", rating: 5, text: "منصة رائعة لاكتشاف الجزائر. وجدت أفضل المطاعم والفنادق بسهولة تامة وبأسعار ممتازة.", avatar: "أب", color: "from-emerald-400 to-teal-500" },
  { name: "Karim Benali", role: "Food Enthusiast", flag: "🇩🇿", rating: 5, text: "The restaurant listings are incredible — authentic Algerian cuisine right at my fingertips. Highly recommend!", avatar: "KB", color: "from-amber-400 to-orange-500" },
];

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
  const getDestName = (d: typeof FEATURED_DESTINATIONS[0]) =>
    lang === "fr" ? d.fr : lang === "ar" ? d.ar : d.name;
  const getDestDesc = (d: typeof FEATURED_DESTINATIONS[0]) =>
    lang === "fr" ? d.descFr : lang === "ar" ? d.descAr : d.desc;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[90vh] min-h-[560px] max-h-[800px] overflow-hidden">
        <div className="absolute inset-0">
          <img src={algiersImg} alt="Algeria" className="w-full h-full object-cover scale-105" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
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

        {/* Floating search bar */}
        <div className="absolute bottom-0 start-0 end-0 flex justify-center px-4">
          <Link href="/search" className="w-full max-w-2xl mb-[-28px] block">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center gap-3 hover:shadow-amber-100 transition-all cursor-pointer group">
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
              { end: 500, suffix: "+", labelKey: "home.stats.places", Icon: MapPin, color: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" },
              { end: 58, suffix: "", labelKey: "home.stats.cities", Icon: Building2, color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
              { end: 24000, suffix: "+", labelKey: "home.stats.tourists", Icon: Users, color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" },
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

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* ── TIPAZA SPOTLIGHT ── */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-cyan-600 uppercase tracking-widest mb-1">{t("home.tipaza.badge")}</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                <Landmark className="w-7 h-7 text-cyan-500" />
                {t("home.tipaza.title")}
              </h2>
            </div>
            <Link href="/tipaza" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          {/* Gallery grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 h-auto lg:h-96">
            {/* Main large image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-3 relative rounded-2xl overflow-hidden group cursor-pointer h-64 lg:h-full bg-gradient-to-br from-cyan-600 to-blue-800"
            >
              <Link href="/tipaza">
                <img
                  src={TIPAZA_GALLERY[0].img}
                  alt="Tipaza Roman Ruins"
                  loading="eager"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 absolute inset-0"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 start-0 end-0 p-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-500 text-white px-3 py-1.5 rounded-full mb-3">
                    <Shield className="w-3.5 h-3.5" /> UNESCO Heritage
                  </span>
                  <h3 className="text-2xl font-black text-white mb-1">{t("home.tipaza.ruinsLabel")}</h3>
                  <p className="text-white/70 text-sm">{t("home.tipaza.ruinsDesc")}</p>
                </div>
              </Link>
            </motion.div>

            {/* 3 smaller images */}
            <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-1 grid-rows-1 lg:grid-rows-3 gap-3">
              {TIPAZA_GALLERY.slice(1).map((item, i) => {
                const GalleryIcon = item.Icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: (i + 1) * 0.12 }}
                    className={`relative rounded-xl overflow-hidden group cursor-pointer ${i === 2 ? "hidden lg:block" : ""}`}
                  >
                    <Link href="/tipaza">
                      <img
                        src={item.img}
                        alt={item.label}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 min-h-[100px]"
                        onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0"; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute bottom-2 start-3 flex items-center gap-1.5">
                        <GalleryIcon className="w-4 h-4 text-white" />
                        <span className="text-white text-xs font-bold">{t(`home.tipaza.${item.label}`)}</span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Tipaza highlights row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {[
              { Icon: Shield, label: t("home.tipaza.h1"), color: "text-cyan-600 bg-cyan-50 dark:bg-cyan-900/20 dark:text-cyan-400" },
              { Icon: Waves, label: t("home.tipaza.h2"), color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400" },
              { Icon: UtensilsCrossed, label: t("home.tipaza.h3"), color: "text-rose-600 bg-rose-50 dark:bg-rose-900/20 dark:text-rose-400" },
              { Icon: Camera, label: t("home.tipaza.h4"), color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400" },
            ].map((h) => (
              <div key={h.label} className={`flex items-center gap-2.5 ${h.color} rounded-xl px-4 py-3`}>
                <h.Icon className="w-5 h-5 shrink-0" />
                <span className="text-sm font-bold leading-tight">{h.label}</span>
              </div>
            ))}
          </motion.div>

          {/* Tipaza CTA buttons */}
          <div className="flex flex-wrap gap-3 mt-4">
            <Link href="/tipaza" className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-black text-sm transition-all shadow-lg shadow-cyan-600/25 active:scale-95">
              <Landmark className="w-4 h-4" /> {t("home.tipaza.btnExplore")}
            </Link>
            <Link href="/hotels?city=Tipaza" className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-cyan-400 rounded-xl font-black text-sm transition-all active:scale-95">
              <Hotel className="w-4 h-4" /> {t("home.tipaza.btnHotels")}
            </Link>
            <Link href="/search?city=Tipaza&type=restaurant" className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-rose-400 rounded-xl font-black text-sm transition-all active:scale-95">
              <UtensilsCrossed className="w-4 h-4" /> {t("home.tipaza.btnRestaurants")}
            </Link>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* ── FEATURED DESTINATIONS (static curated) ── */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-1">{t("home.mustVisit")}</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.featured")}</h2>
            </div>
            <Link href="/attractions" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          {/* Top row: Tipaza (large) + 2 small */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {/* Tipaza — large hero card */}
            <Link href={FEATURED_DESTINATIONS[0].href} className="sm:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`group relative rounded-3xl overflow-hidden h-64 sm:h-80 cursor-pointer bg-gradient-to-br ${FEATURED_DESTINATIONS[0].color}`}
              >
                <img
                  src={FEATURED_DESTINATIONS[0].img}
                  alt={FEATURED_DESTINATIONS[0].name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute top-4 start-4">
                  <span className={`text-xs font-black text-white bg-gradient-to-r ${FEATURED_DESTINATIONS[0].color} px-3 py-1.5 rounded-full shadow-lg`}>
                    {FEATURED_DESTINATIONS[0].badge}
                  </span>
                </div>
                <div className="absolute bottom-0 start-0 end-0 p-6">
                  <h3 className="text-3xl font-black text-white mb-1 group-hover:text-amber-300 transition-colors">
                    {getDestName(FEATURED_DESTINATIONS[0])}
                  </h3>
                  <p className="text-white/75 text-sm mb-3">{getDestDesc(FEATURED_DESTINATIONS[0])}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold bg-white/20 backdrop-blur-sm text-white px-3 py-1.5 rounded-full border border-white/30 group-hover:bg-amber-500/80 transition-all">
                    {t("common.viewDetails")} <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </motion.div>
            </Link>

            {/* Algiers + Oran */}
            <div className="flex flex-col gap-4">
              {FEATURED_DESTINATIONS.slice(1, 3).map((dest, i) => (
                <Link key={dest.name} href={dest.href}>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: (i + 1) * 0.08 }}
                    className={`group relative rounded-2xl overflow-hidden h-[120px] sm:h-[148px] cursor-pointer bg-gradient-to-br ${dest.color.replace("from-", "from-").replace("to-", "to-")}`}
                  >
                    <img
                      src={dest.img}
                      alt={dest.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                    <div className={`absolute inset-0 bg-gradient-to-br ${dest.color} opacity-50 group-hover:opacity-30 transition-opacity`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute top-3 start-3">
                      <span className="text-xs font-bold text-white/80 bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded-full">{dest.badge}</span>
                    </div>
                    <div className="absolute bottom-3 start-3">
                      <h4 className="font-black text-white text-base group-hover:text-amber-300 transition-colors">{getDestName(dest)}</h4>
                      <p className="text-white/60 text-xs">{getDestDesc(dest)}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom row: Constantine, Ghardaia, Sahara */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FEATURED_DESTINATIONS.slice(3).map((dest, i) => (
              <Link key={dest.name} href={dest.href}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: (i + 3) * 0.08 }}
                  className={`group relative rounded-2xl overflow-hidden h-44 cursor-pointer bg-gradient-to-br ${dest.color}`}
                >
                  <img
                    src={dest.img}
                    alt={dest.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${dest.color} opacity-40 group-hover:opacity-20 transition-opacity`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute top-3 start-3">
                    <span className="text-xs font-bold text-white/90 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full">{dest.badge}</span>
                  </div>
                  <div className="absolute bottom-0 start-0 end-0 p-4">
                    <h4 className="font-black text-white text-lg group-hover:text-amber-300 transition-colors">{getDestName(dest)}</h4>
                    <p className="text-white/60 text-xs mt-0.5">{getDestDesc(dest)}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── TOP RATED (from DB) ── */}
        {(loading || topRated.length > 0) && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-1">{t("home.bestOf")}</p>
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

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* ── BEST HOTELS — Booking.com style ── */}
        {/* ═══════════════════════════════════════════════════════════ */}
        {(loading || featured.hotels.length > 0) && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">{t("home.accommodations")}</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <Hotel className="w-7 h-7 text-blue-500" />{t("home.topHotels")}
                </h2>
              </div>
              <Link href="/hotels" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                {t("home.viewAll")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {loading
                ? [...Array(4)].map((_, i) => <SkeletonHotelCard key={i} />)
                : featured.hotels.slice(0, 4).map((h, i) => {
                    const AmenityIcons = HOTEL_AMENITIES[i % HOTEL_AMENITIES.length];
                    const hotelImg = HOTEL_IMGS[i % HOTEL_IMGS.length];
                    return (
                      <Link key={h.id} href={`/place/${h.id}`}>
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.07 }}
                          className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                        >
                          {/* Hotel Image */}
                          <div className="relative h-52 overflow-hidden">
                            <img
                              src={hotelImg}
                              alt={getName(h)}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&q=80"; }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                            {/* Rating badge top-right */}
                            <div className="absolute top-3 end-3">
                              <div className="bg-white dark:bg-gray-900 rounded-xl px-2.5 py-1.5 shadow-lg flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span className="text-sm font-black text-gray-900 dark:text-white">{h.rating.toFixed(1)}</span>
                              </div>
                            </div>

                            {/* Featured badge */}
                            {h.isFeatured && (
                              <div className="absolute top-3 start-3">
                                <span className="text-xs font-black bg-amber-500 text-white px-2.5 py-1 rounded-full flex items-center gap-1">
                                  <Award className="w-3 h-3" /> Featured
                                </span>
                              </div>
                            )}

                            {/* Price bottom */}
                            {h.priceFrom && (
                              <div className="absolute bottom-3 start-3">
                                <div className="bg-black/50 backdrop-blur-sm rounded-xl px-3 py-1.5">
                                  <p className="text-white/60 text-xs leading-none">{t("place.priceFrom")}</p>
                                  <p className="text-white font-black text-sm">{h.priceFrom.toLocaleString()} <span className="text-white/60 font-normal text-xs">{t("common.dzd")}</span></p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Hotel Info */}
                          <div className="p-4">
                            <h3 className="font-black text-gray-900 dark:text-white text-base line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1">
                              {getName(h)}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mb-3">
                              <MapPin className="w-3 h-3 text-blue-500" />{h.city}
                            </p>

                            {/* Star rating row */}
                            <div className="flex items-center gap-0.5 mb-3">
                              {[...Array(5)].map((_, j) => (
                                <Star key={j} className={`w-3.5 h-3.5 ${j < Math.round(h.rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200 dark:fill-gray-600 dark:text-gray-600"}`} />
                              ))}
                              <span className="text-xs text-gray-400 ms-1">({h.reviewCount})</span>
                            </div>

                            {/* Amenity icons */}
                            <div className="flex items-center gap-2 mb-4">
                              {AmenityIcons.map((AmenityIcon, j) => (
                                <div key={j} className="flex items-center gap-1 text-gray-400 dark:text-gray-500">
                                  <AmenityIcon className="w-3.5 h-3.5" />
                                </div>
                              ))}
                              <span className="text-xs text-gray-400 ms-1">&amp; more</span>
                            </div>

                            {/* Book Now button */}
                            <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-sm transition-all active:scale-95 group-hover:shadow-lg group-hover:shadow-blue-600/30">
                              {t("common.bookNow")}
                            </button>
                          </div>
                        </motion.div>
                      </Link>
                    );
                  })
              }
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* ── POPULAR CITIES — redesigned ── */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-1">{t("home.discoverCities")}</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("home.popularCities")}</h2>
            </div>
            <Link href="/map" className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              {t("nav.map")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          {/* Top row: Tipaza (large) + 2 small */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {/* Tipaza — featured large city card */}
            <Link href="/tipaza" className="sm:col-span-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className={`group relative rounded-3xl overflow-hidden h-56 sm:h-72 cursor-pointer bg-gradient-to-br ${ALGERIAN_CITIES[0].grad}`}
              >
                <img
                  src={ALGERIAN_CITIES[0].img}
                  alt="Tipaza"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
                <div className="absolute top-4 start-4">
                  <span className="inline-flex items-center gap-1 text-xs font-black bg-cyan-500 text-white px-3 py-1.5 rounded-full">
                    <Award className="w-3 h-3" /> {t("home.tipaza.badge")}
                  </span>
                </div>
                <div className="absolute bottom-0 start-0 end-0 p-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <h3 className="text-3xl font-black text-white mb-1 group-hover:text-amber-300 transition-colors">
                        {ALGERIAN_CITIES[0].name}
                      </h3>
                      <p className="text-white/60 text-sm mb-2">{ALGERIAN_CITIES[0].ar}</p>
                      <p className="text-white/75 text-sm">{ALGERIAN_CITIES[0].desc}</p>
                    </div>
                    <div className="text-end shrink-0 ms-4">
                      <p className="text-2xl font-black text-amber-400">{ALGERIAN_CITIES[0].places}</p>
                      <p className="text-white/50 text-xs">{t("home.places")}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* Algiers + Oran */}
            <div className="flex flex-col gap-4">
              {ALGERIAN_CITIES.slice(1, 3).map((city, i) => (
                <Link key={city.name} href={city.href}>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: (i + 1) * 0.08 }}
                    className={`group relative rounded-2xl overflow-hidden h-[130px] sm:h-[132px] cursor-pointer bg-gradient-to-br ${city.grad}`}
                  >
                    <img
                      src={city.img}
                      alt={city.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 start-0 end-0 p-4 flex items-end justify-between">
                      <div>
                        <p className="font-black text-white text-lg group-hover:text-amber-300 transition-colors">{city.name}</p>
                        <p className="text-white/60 text-xs">{city.ar}</p>
                      </div>
                      <div className="text-end">
                        <p className="text-lg font-black text-amber-400">{city.places}</p>
                        <p className="text-white/40 text-xs">{t("home.places")}</p>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom row: 4 smaller cities */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {ALGERIAN_CITIES.slice(2).map((city, i) => (
              <Link key={city.name} href={city.href}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: (i + 2) * 0.07 }}
                  className={`group relative rounded-2xl overflow-hidden h-40 cursor-pointer bg-gradient-to-br ${city.grad}`}
                >
                  <img
                    src={city.img}
                    alt={city.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-amber-500/10 transition-opacity duration-300" />
                  <div className="absolute bottom-0 start-0 end-0 p-3">
                    <p className="text-xl font-black text-white group-hover:text-amber-300 transition-colors leading-tight">{city.name}</p>
                    <p className="text-white/60 text-xs">{city.ar}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-amber-400" />
                      <span className="text-amber-400 text-xs font-bold">{city.places}</span>
                      <span className="text-white/50 text-xs">{t("home.places")}</span>
                    </div>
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
                <p className="text-xs font-black text-rose-600 uppercase tracking-widest mb-1">{t("home.cuisine")}</p>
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
                          <img
                            src={[
                              "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&q=80",
                              "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&q=80",
                              "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&q=80",
                              "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=200&q=80",
                            ][i % 4]}
                            alt={getName(r)}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                          />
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
              <p className="text-xs font-black text-purple-600 uppercase tracking-widest mb-1">{t("home.thingsToDo")}</p>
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
              { Icon: Anchor, img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=75", title: "Snorkeling", city: "Tipaza", price: "3,200", color: "from-cyan-400 to-blue-500" },
              { Icon: Telescope, img: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400&q=75", title: "Stargazing Night", city: "Tamanrasset", price: "1,200", color: "from-indigo-500 to-blue-600" },
            ].map((act, i) => (
              <Link key={act.title} href="/activities">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="group cursor-pointer">
                  <div className={`relative h-36 rounded-2xl bg-gradient-to-br ${act.color} overflow-hidden mb-3 group-hover:shadow-xl transition-all duration-300 shadow-md`}>
                    <img src={act.img} alt={act.title} loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out opacity-80"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-3 start-3">
                      <act.Icon className="w-6 h-6 text-white drop-shadow" />
                    </div>
                    <div className="absolute bottom-2 end-2">
                      <span className="text-xs font-black bg-black/40 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">{act.price} {t("common.dzd")}</span>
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
              <p className="text-xs font-black text-pink-600 uppercase tracking-widest mb-1">{t("home.shopping")}</p>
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
