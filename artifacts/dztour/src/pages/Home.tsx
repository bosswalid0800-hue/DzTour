import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { places } from "@/data/places";
import PlaceCard from "@/components/PlaceCard";
import algiersImg from "@assets/algeria-algiers.png";
import saharaImg from "@assets/algeria-sahara.png";

const CATEGORY_INFO = [
  {
    key: "attraction" as const,
    href: "/attractions",
    icon: "🏛️",
    color: "from-amber-400 to-orange-500",
    count: places.filter((p) => p.category === "attraction").length,
  },
  {
    key: "restaurant" as const,
    href: "/restaurants",
    icon: "🍽️",
    color: "from-rose-400 to-pink-500",
    count: places.filter((p) => p.category === "restaurant").length,
  },
  {
    key: "hotel" as const,
    href: "/hotels",
    icon: "🏨",
    color: "from-blue-400 to-indigo-500",
    count: places.filter((p) => p.category === "hotel").length,
  },
  {
    key: "transport" as const,
    href: "/transport",
    icon: "🚗",
    color: "from-teal-400 to-cyan-500",
    count: places.filter((p) => p.category === "transport").length,
  },
];

const HERO_SLIDES = [
  { img: algiersImg, city: "Algiers", sub: "The White City" },
  { img: saharaImg, city: "Tassili n'Ajjer", sub: "Sahara Desert" },
];

export default function Home() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const featured = places.slice(0, 6);
  const topRated = [...places].sort((a, b) => b.rating - a.rating).slice(0, 3);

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
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block text-sm font-semibold bg-amber-500/90 backdrop-blur-sm px-4 py-1.5 rounded-full mb-5 tracking-wide uppercase">
              Algeria Tourism Guide
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-4 leading-tight tracking-tight">
              {t("home.hero.title")}
            </h1>
            <p className="text-lg sm:text-xl text-white/85 max-w-2xl mx-auto mb-8 leading-relaxed">
              {t("home.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/attractions"
                className="px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold text-base transition-all shadow-lg hover:shadow-amber-500/40 active:scale-95"
              >
                {t("home.hero.cta")}
              </Link>
              <Link
                href="/map"
                className="px-7 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-xl font-semibold text-base border border-white/30 transition-all active:scale-95"
              >
                {t("nav.map")}
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Search bar overlay */}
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
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {t("home.categories")}
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORY_INFO.map((cat, i) => (
              <motion.div
                key={cat.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                <Link href={cat.href}>
                  <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${cat.color} p-6 cursor-pointer group hover:scale-105 transition-transform duration-200 shadow-md`}>
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
                      {cat.icon}
                    </div>
                    <h3 className="text-white font-bold text-lg mb-0.5">
                      {t(`categories.${cat.key}`)}
                    </h3>
                    <p className="text-white/75 text-sm">{cat.count} places</p>
                    <div className="absolute -bottom-3 -end-3 w-16 h-16 bg-white/10 rounded-full" />
                    <div className="absolute -top-2 -start-2 w-10 h-10 bg-white/10 rounded-full" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Top Rated */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {t("home.topPlaces")}
            </h2>
            <Link href="/attractions" className="text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1">
              {t("common.viewAll")}
              <svg className="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {topRated.map((place, i) => (
              <Link key={place.id} href={`/place/${place.id}`}>
                <div className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-amber-200 dark:hover:border-amber-800 transition-all group">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${i === 0 ? "from-amber-400 to-orange-500" : i === 1 ? "from-blue-400 to-indigo-500" : "from-emerald-400 to-teal-500"} flex items-center justify-center text-2xl shrink-0`}>
                    {i === 0 ? "🏅" : i === 1 ? "🥈" : "🥉"}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm truncate">
                      {place.name[lang] || place.name.en}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{place.city}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 24 24">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{place.rating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {t("home.featured")}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((place, i) => (
              <PlaceCard key={place.id} place={place} index={i} />
            ))}
          </div>
        </section>

        {/* Sahara Banner */}
        <section className="mb-14">
          <div className="relative rounded-3xl overflow-hidden h-72">
            <img src={saharaImg} alt="Sahara" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            <div className="absolute inset-0 flex items-center px-8 sm:px-12">
              <div className="max-w-md">
                <span className="text-amber-400 text-sm font-semibold uppercase tracking-wider mb-2 block">Featured</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 leading-tight">
                  The Sahara Awaits
                </h3>
                <p className="text-white/80 text-sm mb-5 leading-relaxed">
                  Experience the world's largest hot desert — ancient rock art, towering dunes, and skies full of stars.
                </p>
                <Link href="/place/3" className="inline-flex px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold text-sm transition-all active:scale-95">
                  {t("common.viewDetails")}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
