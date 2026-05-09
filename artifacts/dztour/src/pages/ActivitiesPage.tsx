import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { MapPin, Clock, Star, MessageCircle, Target } from "lucide-react";

const ACTIVITIES = [
  {
    icon: "🐪", titleKey: "Camel Trekking", city: "Tamanrasset", price: "2,500", duration: "3h",
    rating: 4.9, reviews: 312, color: "from-yellow-400 to-amber-500",
    desc: "Ride across golden Saharan dunes with experienced Tuareg guides. Witness spectacular sunsets over the Hoggar mountains.",
    tags: ["Desert", "Adventure", "Nature"],
  },
  {
    icon: "🏺", titleKey: "Traditional Pottery Workshop", city: "Ghardaia", price: "800", duration: "2h",
    rating: 4.7, reviews: 145, color: "from-amber-400 to-orange-500",
    desc: "Learn the ancient Mozabite art of pottery making with local master craftspeople in the UNESCO M'Zab Valley.",
    tags: ["Culture", "Art"],
  },
  {
    icon: "🤿", titleKey: "Snorkeling & Diving", city: "Bejaia", price: "3,200", duration: "4h",
    rating: 4.8, reviews: 89, color: "from-cyan-400 to-blue-500",
    desc: "Explore the crystal-clear Mediterranean waters off the Bejaia coast — vibrant marine life and ancient shipwrecks await.",
    tags: ["Water Sports", "Adventure", "Nature"],
  },
  {
    icon: "🎭", titleKey: "Algerian Cultural Festival", city: "Algiers", price: "Free", duration: "All day",
    rating: 4.6, reviews: 520, color: "from-purple-400 to-violet-500",
    desc: "Immerse yourself in traditional Algerian music, dance, and cuisine at one of Algiers' vibrant cultural festivals.",
    tags: ["Culture", "Food", "Night"],
  },
  {
    icon: "🧗", titleKey: "Rock Climbing – Hoggar", city: "Tamanrasset", price: "4,500", duration: "Full day",
    rating: 4.9, reviews: 67, color: "from-stone-400 to-gray-500",
    desc: "Scale the dramatic volcanic peaks of the Hoggar Mountains with certified mountain guides. Epic views guaranteed.",
    tags: ["Adventure", "Nature"],
  },
  {
    icon: "🌊", titleKey: "Coastal Kayaking", city: "Tipaza", price: "1,800", duration: "3h",
    rating: 4.7, reviews: 203, color: "from-teal-400 to-cyan-500",
    desc: "Paddle along the stunning Tipaza coastline, past Roman ruins and through natural sea caves carved by the Mediterranean.",
    tags: ["Water Sports", "Nature"],
  },
  {
    icon: "🏇", titleKey: "Horseback Riding", city: "Oran", price: "2,200", duration: "2h",
    rating: 4.5, reviews: 178, color: "from-rose-400 to-pink-500",
    desc: "Explore the rolling hills near Oran on horseback with trained horses and experienced equestrian guides.",
    tags: ["Adventure", "Nature"],
  },
  {
    icon: "🎨", titleKey: "Berber Art Painting", city: "Tizi Ouzou", price: "600", duration: "2.5h",
    rating: 4.8, reviews: 94, color: "from-fuchsia-400 to-purple-500",
    desc: "Create your own Berber-inspired painting under the guidance of a Kabyle artist using traditional patterns and colors.",
    tags: ["Art", "Culture"],
  },
  {
    icon: "⭐", titleKey: "Sahara Stargazing Night", city: "Tamanrasset", price: "1,200", duration: "Evening",
    rating: 5.0, reviews: 411, color: "from-indigo-500 to-blue-600",
    desc: "Spend a magical evening under the Sahara's unpolluted skies with a professional astronomer and a traditional tea ceremony.",
    tags: ["Night", "Nature"],
  },
  {
    icon: "🧘", titleKey: "Yoga & Wellness Retreat", city: "Tlemcen", price: "1,500", duration: "Half day",
    rating: 4.6, reviews: 72, color: "from-green-400 to-emerald-500",
    desc: "Find inner peace in the serene gardens of Tlemcen with guided yoga, meditation, and traditional herbal wellness rituals.",
    tags: ["Wellness"],
  },
  {
    icon: "🍳", titleKey: "Algerian Cooking Class", city: "Constantine", price: "950", duration: "3h",
    rating: 4.9, reviews: 289, color: "from-orange-400 to-red-500",
    desc: "Learn to cook authentic Algerian dishes like couscous, tajine, and makroud with a professional Algerian chef.",
    tags: ["Food", "Culture"],
  },
  {
    icon: "🚴", titleKey: "Cycling Through Kabylie", city: "Tizi Ouzou", price: "1,100", duration: "4h",
    rating: 4.7, reviews: 136, color: "from-lime-400 to-green-500",
    desc: "Cycle through the breathtaking Kabylie highlands, past Berber villages, olive groves, and stunning mountain panoramas.",
    tags: ["Adventure", "Nature"],
  },
];

const ALL_TAGS = ["All", "Adventure", "Culture", "Nature", "Water Sports", "Art", "Food", "Wellness", "Night"];

export default function ActivitiesPage() {
  const { t } = useTranslation();
  const [activeTag, setActiveTag] = useState("All");
  const [sortBy, setSortBy] = useState<"rating" | "price">("rating");

  const filtered = ACTIVITIES
    .filter((a) => activeTag === "All" || a.tags.includes(activeTag))
    .sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      const pa = a.price === "Free" ? 0 : parseInt(a.price.replace(",", ""));
      const pb = b.price === "Free" ? 0 : parseInt(b.price.replace(",", ""));
      return pa - pb;
    });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero */}
      <div className="bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-700 text-white py-16 px-4 relative overflow-hidden">
        <div className="absolute top-4 end-8 opacity-10">
          <Target className="w-40 h-40" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 text-xs font-black bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full mb-5 tracking-widest uppercase border border-white/30">
              <Target className="w-3.5 h-3.5" />
              {t("activities.badge")}
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">{t("activities.title")}</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">{t("activities.subtitle")}</p>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm">
              <div className="text-center">
                <div className="text-3xl font-black">{ACTIVITIES.length}+</div>
                <div className="text-white/70">{t("activities.count")}</div>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <div className="text-3xl font-black">6+</div>
                <div className="text-white/70">{t("activities.cities")}</div>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <div className="text-3xl font-black">4.8★</div>
                <div className="text-white/70">{t("activities.avgRating")}</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTag === tag
                    ? "bg-purple-600 text-white shadow-md shadow-purple-200 dark:shadow-purple-900/30"
                    : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-purple-300 hover:text-purple-600"
                }`}
              >
                {tag === "All" ? t("activities.allTags") : tag}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "rating" | "price")}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="rating">{t("activities.sortRating")}</option>
            <option value="price">{t("activities.sortPrice")}</option>
          </select>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{filtered.length} {t("activities.found")}</p>

        {filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-4">
              <Target className="w-10 h-10 text-purple-400" />
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{t("categoryPage.noPlaces")}</h3>
            <button onClick={() => setActiveTag("All")} className="mt-4 px-6 py-2.5 bg-purple-600 text-white rounded-xl font-semibold">
              {t("categoryPage.clearFilters")}
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((act, i) => (
              <motion.div
                key={act.titleKey}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`relative h-44 bg-gradient-to-br ${act.color} flex items-center justify-center overflow-hidden`}>
                  <span className="text-7xl group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">{act.icon}</span>
                  <div className="absolute top-3 start-3 flex gap-1.5 flex-wrap">
                    {act.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="text-xs font-semibold bg-black/25 backdrop-blur-sm text-white px-2 py-0.5 rounded-full border border-white/20">{tag}</span>
                    ))}
                  </div>
                  <div className="absolute bottom-3 end-3">
                    <span className="text-sm font-black bg-white/95 backdrop-blur-sm text-gray-900 px-3 py-1 rounded-xl shadow">
                      {act.price === "Free" ? t("common.free") : `${act.price} ${t("common.dzd")}`}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-black text-gray-900 dark:text-white text-base leading-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{act.titleKey}</h3>
                    <div className="flex items-center gap-1 shrink-0 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{act.rating}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{act.city}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{act.duration}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{act.reviews}</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2 mb-4">{act.desc}</p>
                  <Link href="/register">
                    <button className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-bold transition-all active:scale-95 shadow-sm shadow-purple-200 dark:shadow-purple-900/30">
                      {t("activities.book")}
                    </button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-100 dark:border-purple-800 rounded-3xl p-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl mb-4">
            <Target className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("activities.ctaTitle")}</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-md mx-auto">{t("activities.ctaDesc")}</p>
          <Link href="/join" className="inline-flex items-center gap-2 px-7 py-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-purple-200 dark:shadow-purple-900/30 active:scale-95">
            🚀 {t("activities.ctaBtn")}
          </Link>
        </div>
      </div>
    </div>
  );
}
