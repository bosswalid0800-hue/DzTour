import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Landmark, Waves, Mountain, MapPin, Star, ChevronRight,
  Navigation, Hotel, UtensilsCrossed, Compass, Clock, Phone,
  Camera, Anchor, Award, Shield, Sun, Users, ExternalLink,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";

const TIPAZA_HERO = `${import.meta.env.BASE_URL}tipaza-hero.jpg`;
const TIPAZA_RUINS_LOCAL = `${import.meta.env.BASE_URL}tipaza-ruins.jpg`;

/* ─── Static attraction data ─── */
const ATTRACTIONS = [
  {
    id: "ruins",
    icon: Landmark,
    color: "from-amber-500 to-orange-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-500",
    nameEn: "Roman Ruins of Tipaza",
    nameFr: "Ruines Romaines de Tipaza",
    nameAr: "الآثار الرومانية لتيبازة",
    descEn: "Walk through a 1st-century Roman city perched above the Mediterranean. Explore the ancient amphitheater, Roman baths, early Christian basilicas, stone temples, and hundreds of standing columns — all with breathtaking sea views.",
    descFr: "Promenez-vous dans une ville romaine du 1er siècle surplombant la Méditerranée. Explorez l'amphithéâtre, les thermes romains, les basiliques paléochrétiennes et les temples.",
    descAr: "تجول في مدينة رومانية من القرن الأول فوق البحر المتوسط. استكشف المسرح الروماني القديم والحمامات الرومانية والكنائس المسيحية المبكرة والمعابد والأعمدة الحجرية.",
    badge: "🏛️ UNESCO World Heritage",
    image: TIPAZA_RUINS_LOCAL,
    hours: "08:00 – 17:30",
    tip: "Best visited at sunrise when you have the ruins to yourself",
  },
  {
    id: "beach",
    icon: Waves,
    color: "from-cyan-500 to-blue-600",
    bg: "bg-cyan-50 dark:bg-cyan-950/30",
    border: "border-cyan-200 dark:border-cyan-800",
    iconBg: "bg-cyan-500",
    nameEn: "Tipaza & Chenoua Beaches",
    nameFr: "Plages de Tipaza & Chenoua",
    nameAr: "شواطئ تيبازة والشنوة",
    descEn: "Crystal-clear turquoise Mediterranean water, white pebble shores, and stunning views of Cap Chenoua's lighthouse. Perfect for swimming, snorkeling, and watching the sun set over the sea.",
    descFr: "Eaux méditerranéennes turquoise cristallines, plages de galets blancs et vue imprenable sur le phare du Cap Chenoua.",
    descAr: "مياه البحر الأبيض المتوسط الفيروزية الصافية وشواطئ الحصى البيضاء وإطلالات رائعة على منارة رأس الشنوة.",
    badge: "🏖️ Crystal Clear Water",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=85",
    hours: "Always open",
    tip: "Visit in June–September for the best swimming conditions",
  },
  {
    id: "chenoua",
    icon: Mountain,
    color: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-500",
    nameEn: "Mount Chenoua",
    nameFr: "Mont Chenoua",
    nameAr: "جبل الشنوة",
    descEn: "A magnificent mountain rising from the sea, home to traditional Amazigh (Berber) villages. Hike the forested trails to panoramic viewpoints overlooking the entire Bay of Tipaza and the Roman ruins below.",
    descFr: "Une magnifique montagne surgissant de la mer, abritant des villages amazighs traditionnels. Randonnée sur des sentiers forestiers jusqu'aux panoramas.",
    descAr: "جبل رائع يرتفع من البحر، موطن القرى الأمازيغية التقليدية. تسلق المسارات الحرجية إلى نقاط إطلالة بانورامية تطل على خليج تيبازة.",
    badge: "⛰️ Amazigh Culture",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=85",
    hours: "Hiking: dawn to dusk",
    tip: "Bring water and wear sturdy shoes — the summit trail takes 2 hours",
  },
  {
    id: "mausoleum",
    icon: Award,
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    iconBg: "bg-violet-500",
    nameEn: "Royal Mausoleum of Mauretania",
    nameFr: "Mausolée Royal de Maurétanie",
    nameAr: "المقبرة الملكية الموريتانية",
    descEn: "Also called 'Tombeau de la Chrétienne,' this monumental cylindrical tower (32m tall, 60m diameter) is the royal tomb of Numidian and Mauritanian kings — over 2,000 years old and visible for miles across the coast.",
    descFr: "Aussi appelé 'Tombeau de la Chrétienne', ce monumental cylindre de 32m de haut est le tombeau royal des rois numides et mauritaniens, vieux de plus de 2000 ans.",
    descAr: "يُعرف أيضاً بـ 'قبر المسيحية'، هذا البرج الاسطواني الضخم (32 متراً ارتفاعاً، 60 متراً قطراً) هو مقبرة الملوك النوميديين والموريتانيين — يعود لأكثر من 2000 عام.",
    badge: "🏺 2,000+ Years Old",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=85",
    hours: "09:00 – 17:00",
    tip: "Located on the N11 road between Tipaza and Cherchell, 5km east of Tipaza",
  },
  {
    id: "harbor",
    icon: Anchor,
    color: "from-blue-500 to-indigo-600",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-800",
    iconBg: "bg-blue-500",
    nameEn: "Tipaza Harbor & Marina",
    nameFr: "Port et Marina de Tipaza",
    nameAr: "ميناء تيبازة والمرسى",
    descEn: "A charming fishing harbor and marina with colorful boats, fresh seafood restaurants, and a relaxed coastal atmosphere. Watch fishermen bring in the morning catch, enjoy grilled sea bass, and sip mint tea at sunset.",
    descFr: "Un charmant port de pêche et marina avec des bateaux colorés, des restaurants de fruits de mer frais et une atmosphère côtière détendue.",
    descAr: "ميناء صيد ساحر ومرسى مع قوارب ملونة ومطاعم مأكولات بحرية طازجة وأجواء ساحلية مريحة.",
    badge: "⚓ Fresh Seafood",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=85",
    hours: "Always open",
    tip: "Visit early morning (6–8am) to see the fishermen return with their catch",
  },
];

const QUICK_FACTS = [
  { icon: MapPin, label: "Distance from Algiers", value: "70 km west" },
  { icon: Shield, label: "UNESCO Status", value: "World Heritage Site" },
  { icon: Sun, label: "Best Season", value: "April – October" },
  { icon: Clock, label: "Recommended Stay", value: "1–2 days" },
  { icon: Users, label: "Type", value: "History + Beach" },
  { icon: Camera, label: "Photo Spots", value: "Ruins at sunrise" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.55, ease: "easeOut" as const },
  }),
};

export default function TipazaPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [activeAttr, setActiveAttr] = useState("ruins");
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    api.listings.list({ limit: 50, page: 1 }).then((r) => {
      setListings(r.data.filter((l) => l.city === "Tipaza"));
    }).catch(() => {});
  }, []);

  const getName = (l: ApiListing) =>
    lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  const hotels = listings.filter((l) => l.type === "hotel");
  const restaurants = listings.filter((l) => l.type === "restaurant");
  const guides = listings.filter((l) => l.type === "guide");

  const active = ATTRACTIONS.find((a) => a.id === activeAttr) ?? ATTRACTIONS[0];
  const attrName = lang === "fr" ? active.nameFr : lang === "ar" ? active.nameAr : active.nameEn;
  const attrDesc = lang === "fr" ? active.descFr : lang === "ar" ? active.descAr : active.descEn;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] max-h-[900px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={imgError ? "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=1600&q=90" : TIPAZA_HERO}
            alt="Tipaza Roman ruins with Mediterranean sea and Mount Chenoua"
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
        </div>

        {/* Breadcrumb */}
        <div className="relative z-10 pt-6 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 text-white/60 text-xs font-semibold">
              <Link href="/" className="hover:text-white transition-colors">DzTour</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/search" className="hover:text-white transition-colors">Destinations</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">Tipaza</span>
            </div>
          </div>
        </div>

        {/* Hero content */}
        <div className="absolute inset-0 flex items-end">
          <div className="w-full px-4 sm:px-8 pb-12 md:pb-16">
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-white text-xs font-black rounded-full shadow-lg">
                    🏛️ UNESCO World Heritage
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    📍 70 km from Algiers
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🌊 Mediterranean Coast
                  </span>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-none mb-3 tracking-tight">
                  Tipaza
                </h1>
                <p className="text-lg sm:text-2xl font-semibold text-amber-300 mb-4">
                  The Pearl of the Algerian Mediterranean
                </p>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed mb-8">
                  Discover Tipaza — the Algerian Mediterranean jewel where ancient civilizations meet the beauty of the sea. Explore UNESCO Roman ruins, stunning beaches, mountain landscapes, and unforgettable cultural experiences.
                </p>

                {/* CTA buttons */}
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/search?city=Tipaza"
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-sm transition-all shadow-2xl shadow-amber-500/40 active:scale-95"
                  >
                    <Navigation className="w-4 h-4" /> Explore Tipaza
                  </Link>
                  <Link
                    href="/map"
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-sm border border-white/30 transition-all active:scale-95"
                  >
                    <MapPin className="w-4 h-4" /> View on Map
                  </Link>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=36.5941,2.4503"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-blue-500/80 hover:bg-blue-600/90 backdrop-blur-sm text-white rounded-2xl font-black text-sm transition-all active:scale-95"
                  >
                    <ExternalLink className="w-4 h-4" /> Directions
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── QUICK FACTS ── */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {QUICK_FACTS.map((fact, i) => (
              <motion.div
                key={fact.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="flex flex-col items-center text-center gap-2 p-3"
              >
                <div className="w-9 h-9 bg-amber-50 dark:bg-amber-950/40 rounded-xl flex items-center justify-center">
                  <fact.icon className="w-4.5 h-4.5 text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{fact.label}</p>
                <p className="text-xs font-black text-gray-900 dark:text-white leading-tight">{fact.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MAIN ATTRACTIONS (interactive) ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-3">
              Must-See Attractions
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
              Discover What Makes Tipaza Special
            </h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Five iconic experiences — from 2,000-year-old Roman ruins to crystal Mediterranean beaches
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-[340px_1fr] gap-6">
            {/* Attraction tab list */}
            <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {ATTRACTIONS.map((attr) => (
                <button
                  key={attr.id}
                  onClick={() => setActiveAttr(attr.id)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-start transition-all shrink-0 w-[200px] lg:w-auto border ${
                    activeAttr === attr.id
                      ? `bg-gradient-to-r ${attr.color} text-white shadow-lg border-transparent`
                      : `bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 ${attr.border}`
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${activeAttr === attr.id ? "bg-white/20" : attr.iconBg}`}>
                    <attr.icon className={`w-4.5 h-4.5 ${activeAttr === attr.id ? "text-white" : "text-white"}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black leading-tight line-clamp-1">
                      {lang === "fr" ? attr.nameFr : lang === "ar" ? attr.nameAr : attr.nameEn}
                    </p>
                    <p className={`text-[10px] mt-0.5 font-semibold ${activeAttr === attr.id ? "text-white/70" : "text-gray-400"}`}>
                      {attr.hours}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Active attraction detail */}
            <motion.div
              key={activeAttr}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800"
            >
              {/* Image */}
              <div className="relative h-64 sm:h-72 overflow-hidden">
                <img
                  src={active.image}
                  alt={attrName}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute top-4 start-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-black text-white bg-gradient-to-r ${active.color}`}>
                    {active.badge}
                  </span>
                </div>
                <div className="absolute bottom-4 start-4 end-4">
                  <h3 className="text-xl sm:text-2xl font-black text-white">{attrName}</h3>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-5">{attrDesc}</p>

                <div className={`flex items-start gap-3 p-4 rounded-2xl ${active.bg} ${active.border} border mb-5`}>
                  <Sun className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-black text-gray-700 dark:text-gray-300 mb-0.5">Traveller Tip</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{active.tip}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span className="font-semibold">{active.hours}</span>
                  </div>
                  <Link
                    href="/search?city=Tipaza"
                    className={`ms-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r ${active.color} transition-all hover:opacity-90`}
                  >
                    Book Visit <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PHOTO GALLERY ── */}
      <section className="py-8 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6">
            📸 Tipaza Through the Lens
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { src: TIPAZA_HERO, caption: "Roman Ruins & Mediterranean Sea" },
              { src: TIPAZA_RUINS_LOCAL, caption: "Ancient Roman Theater" },
              { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80", caption: "Chenoua Beach" },
              { src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80", caption: "Mount Chenoua" },
            ].map((photo, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className={`relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 ${i === 0 ? "col-span-2 row-span-1 h-56 sm:h-64" : "h-32 sm:h-40"}`}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity">
                  <p className="absolute bottom-2 start-2 end-2 text-white text-xs font-bold">{photo.caption}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LISTINGS FROM DB ── */}
      {(hotels.length > 0 || restaurants.length > 0 || guides.length > 0) && (
        <section className="py-16 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-3">
                Book in Tipaza
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
                Hotels, Restaurants & Guides
              </h2>
            </motion.div>

            {/* Hotels */}
            {hotels.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-indigo-500 rounded-xl flex items-center justify-center">
                    <Hotel className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Hotels & Stays</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hotels.map((l, i) => (
                    <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Restaurants */}
            {restaurants.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-500 rounded-xl flex items-center justify-center">
                    <UtensilsCrossed className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Restaurants & Seafood</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {restaurants.map((l, i) => (
                    <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Guides */}
            {guides.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center">
                    <Compass className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Local Guides</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {guides.map((l, i) => (
                    <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── WHY TIPAZA SECTION ── */}
      <section className="py-16 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-amber-600 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-4">
                Why Visit Tipaza
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5">
                Where History Meets the Sea
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Tipaza is unique in Algeria and among the most extraordinary sites in the entire Mediterranean. Where else can you explore ancient Roman columns with your feet in the sand and mountains rising behind you?
              </p>
              <div className="space-y-4">
                {[
                  { icon: "🏛️", title: "UNESCO Roman Ruins", desc: "Ancient theater, baths, and basilicas overlooking the Mediterranean" },
                  { icon: "🏖️", title: "Crystal Beaches", desc: "Chenoua beach with turquoise water and pebble shores" },
                  { icon: "⛰️", title: "Amazigh Heritage", desc: "Traditional Berber villages on the slopes of Mount Chenoua" },
                  { icon: "🐟", title: "Fresh Seafood", desc: "The freshest fish and langoustines from Tipaza's own harbor" },
                  { icon: "📏", title: "Close to Algiers", desc: "Just 70km — an easy day trip or weekend escape from the capital" },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="text-xl shrink-0 mt-0.5">{item.icon}</span>
                    <div>
                      <p className="font-black text-sm text-gray-900 dark:text-white">{item.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden aspect-[4/5] shadow-2xl">
                <img
                  src={TIPAZA_HERO}
                  alt="Tipaza Roman ruins"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=800&q=85";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 start-4 end-4">
                  <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">Roman Ruins of Tipaza</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-[10px] text-gray-500 ms-1">UNESCO • 1st century AD</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute -top-4 -end-4 w-20 h-20 bg-amber-500 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white rotate-6">
                <span className="text-2xl">🏛️</span>
                <span className="text-[9px] font-black text-center leading-tight mt-1">UNESCO<br/>Heritage</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="relative overflow-hidden py-16 px-4 sm:px-6">
        <div className="absolute inset-0">
          <img
            src={TIPAZA_HERO}
            alt="Tipaza"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto text-white">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-black text-amber-400 uppercase tracking-widest mb-4">
              Plan Your Tipaza Trip
            </span>
            <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">
              Ready to Explore the Algerian Mediterranean?
            </h2>
            <p className="text-white/80 text-base sm:text-lg mb-8 leading-relaxed">
              Book your hotel, find a local guide, reserve a restaurant table, and navigate Tipaza — all through DzTour.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/search?city=Tipaza" className="inline-flex items-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black transition-all shadow-2xl shadow-amber-500/30 active:scale-95">
                <Navigation className="w-4 h-4" /> Find Hotels & Guides
              </Link>
              <Link href="/map" className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black border border-white/30 transition-all active:scale-95">
                <MapPin className="w-4 h-4" /> Open Map
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ─── Mini listing card ─── */
function ListingCard({ listing, name, index }: { listing: ApiListing; name: string; index: number }) {
  const TYPE_COLORS: Record<string, string> = {
    hotel: "bg-indigo-500", restaurant: "bg-red-500", guide: "bg-emerald-500",
    attraction: "bg-amber-500", car_rental: "bg-teal-500", taxi: "bg-yellow-500",
    emergency: "bg-red-600", airbnb: "bg-pink-500",
  };

  const imgSrc = listing.imageUrl && !listing.imageUrl.startsWith("/dztour/images/")
    ? listing.imageUrl
    : "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=75";

  return (
    <motion.div
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeUp}
    >
      <Link href={`/place/${listing.id}`} className="block group">
        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="relative h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img src={imgSrc} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className={`absolute top-3 start-3 px-2 py-0.5 rounded-full text-[10px] font-black text-white ${TYPE_COLORS[listing.type] ?? "bg-amber-500"}`}>
              {listing.type.replace("_", " ")}
            </div>
          </div>
          <div className="p-4">
            <h4 className="font-black text-sm text-gray-900 dark:text-white line-clamp-1 mb-1">{name}</h4>
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{Number(listing.rating).toFixed(1)}</span>
              <span className="text-xs text-gray-400">({listing.reviewCount})</span>
              {listing.priceFrom && (
                <span className="ms-auto text-xs font-black text-amber-600 dark:text-amber-400">
                  {Number(listing.priceFrom).toLocaleString()} DZD
                </span>
              )}
            </div>
            {listing.phone && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Phone className="w-3 h-3" />
                <span>{listing.phone}</span>
              </div>
            )}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-gray-400">{listing.openingHours ?? "Open"}</span>
              <span className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                View Details <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
