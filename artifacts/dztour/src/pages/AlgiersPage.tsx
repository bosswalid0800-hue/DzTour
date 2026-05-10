import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Landmark, Building2, MapPin, Star, ChevronRight,
  Navigation, Hotel, UtensilsCrossed, Compass, Clock, Phone,
  Sun, ExternalLink, Trees, Church, Mail,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";

const ALGIERS_HERO = `${import.meta.env.BASE_URL}algiers-hero.jpg`;

/* ─── Attractions ─── */
const ATTRACTIONS = [
  {
    id: "casbah",
    icon: Landmark,
    color: "from-amber-500 to-orange-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-500",
    nameEn: "Casbah of Algiers (UNESCO)",
    nameFr: "Casbah d'Alger (UNESCO)",
    nameAr: "قصبة الجزائر (يونسكو)",
    descEn: "A UNESCO World Heritage Site perched on a hill overlooking the Bay of Algiers. The Casbah's labyrinthine alleys, Ottoman palaces (djeninas), historic mosques, and Andalusian gardens have survived intact since the 16th century. It remains one of the Arab world's most extraordinary medinas — still lived in, still breathing.",
    descFr: "Site du patrimoine mondial de l'UNESCO perché sur une colline surplombant la baie d'Alger. Les ruelles labyrinthiques de la Casbah, ses palais ottomans, mosquées historiques et jardins andalous ont survécu depuis le XVIe siècle.",
    descAr: "موقع تراث عالمي لليونسكو يتربع على تل مطل على خليج الجزائر. أزقة القصبة المتشابكة والقصور العثمانية والمساجد التاريخية والحدائق الأندلسية ظلت قائمة منذ القرن السادس عشر — حي حي نابض بالحياة.",
    badge: "🏛️ UNESCO World Heritage",
    image: "https://images.unsplash.com/photo-1591543860590-4fe4dfde2441?w=800&q=85",
    hours: "08:00 – 18:00",
    tip: "Enter from the top (rue de la Casbah) and walk downhill — easier navigation and better views over the bay at each turn",
  },
  {
    id: "maqam",
    icon: Building2,
    color: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-500",
    nameEn: "Maqam Echahid — Martyrs' Memorial",
    nameFr: "Maqam Echahid — Monument aux Martyrs",
    nameAr: "مقام الشهيد — صرح التحرير",
    descEn: "Algeria's most powerful national symbol — a 92-metre concrete monument shaped like three upright palm leaves, inaugurated in 1982 for the 20th anniversary of independence. It honours the 1.5 million martyrs of the 1954–1962 Liberation War. The panoramic terrace offers the city's finest 360° view over Algiers and the Mediterranean.",
    descFr: "Le symbole national le plus puissant d'Algérie — un monument en béton de 92 mètres en forme de trois feuilles de palmier, inauguré en 1982 pour le 20e anniversaire de l'indépendance.",
    descAr: "الرمز الوطني الأكثر قوة في الجزائر — صرح خرساني ارتفاعه 92 متراً على شكل ثلاث أوراق نخيل منتصبة، يكرم 1.5 مليون شهيد من ثورة التحرير 1954–1962. من التراس البانورامي أجمل منظر 360 درجة على الجزائر والبحر المتوسط.",
    badge: "🕊️ Independence Monument — 92m",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=85",
    hours: "09:00 – 17:30",
    tip: "Visit at sunset — the golden light on the three petals against the sea is unforgettable. The museum inside covers the War of Liberation",
  },
  {
    id: "mosque",
    icon: Landmark,
    color: "from-indigo-500 to-blue-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/30",
    border: "border-indigo-200 dark:border-indigo-800",
    iconBg: "bg-indigo-500",
    nameEn: "Grande Mosquée d'Alger",
    nameFr: "Grande Mosquée d'Alger",
    nameAr: "جامع الجزائر الأعظم",
    descEn: "The world's third-largest mosque and Africa's largest, opened in 2019. Its 265-metre minaret is the tallest in the world and visible from anywhere in the capital. A breathtaking work of contemporary Islamic architecture combining traditional Algerian craftsmanship with cutting-edge engineering, built on the shores of the Mediterranean.",
    descFr: "La troisième plus grande mosquée du monde et la plus grande d'Afrique, inaugurée en 2019. Son minaret de 265 mètres est le plus haut du monde, visible de toute la capitale.",
    descAr: "ثالث أكبر مسجد في العالم وأكبر مسجد في أفريقيا، افتُتح عام 2019. مئذنته البالغة 265 متراً هي الأطول في العالم ويمكن رؤيتها من أي مكان في العاصمة. تحفة معمارية إسلامية معاصرة على شاطئ البحر المتوسط.",
    badge: "🕌 World's 3rd Largest Mosque",
    image: "https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800&q=85",
    hours: "Open for prayers (exterior anytime)",
    tip: "Non-Muslims can admire from the outside — the reflecting pool in front makes for an extraordinary photograph, especially at night when the minaret is lit up",
  },
  {
    id: "garden",
    icon: Trees,
    color: "from-green-500 to-emerald-600",
    bg: "bg-green-50 dark:bg-green-950/30",
    border: "border-green-200 dark:border-green-800",
    iconBg: "bg-green-500",
    nameEn: "El Hamma Botanical Garden",
    nameFr: "Jardin d'Essai du Hamma",
    nameAr: "حديقة التجارب بالحامة",
    descEn: "One of the world's most remarkable botanical gardens, established by the French in 1832. Spread over 32 hectares, it houses over 3,000 plant species including century-old eucalyptus trees, rare palms from across the globe, and magnificent tropical gardens that were the backdrop for Napoleon III's 1860 visit. A lush green escape in the heart of Algiers.",
    descFr: "L'un des jardins botaniques les plus remarquables du monde, établi par les Français en 1832. Sur 32 hectares, il abrite plus de 3 000 espèces végétales.",
    descAr: "واحدة من أجمل الحدائق النباتية في العالم، أُسست عام 1832 وتمتد على 32 هكتاراً تضم أكثر من 3000 نوع نباتي من أشجار أوكالبتوس معمّرة ونخيل نادر من مختلف أنحاء العالم.",
    badge: "🌿 Founded 1832 — 3,000 Species",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=85",
    hours: "08:00 – 18:00",
    tip: "The palm avenue leading to the main greenhouse is particularly magical at golden hour. Don't miss the century-old dragon blood tree (Dracaena draco)",
  },
  {
    id: "notredame",
    icon: Church,
    color: "from-rose-500 to-pink-600",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-800",
    iconBg: "bg-rose-500",
    nameEn: "Notre-Dame d'Afrique",
    nameFr: "Notre-Dame d'Afrique",
    nameAr: "كاتدرائية السيدة الإفريقية",
    descEn: "A Byzantine-European basilica built in 1872, perched dramatically on a cliff above the Mediterranean. The interior features a stunning mosaic of the Black Madonna with the inscription 'Notre-Dame d'Afrique, priez pour nous et pour les Musulmans'. A remarkable symbol of Algiers' multicultural heritage with breathtaking sea views.",
    descFr: "Une basilique byzantino-européenne construite en 1872, perchée dramatiquement sur une falaise au-dessus de la Méditerranée avec une vue imprenable sur la baie d'Alger.",
    descAr: "كاتدرائية بيزنطية-أوروبية بُنيت عام 1872، تقع فوق منحدر يطل على البحر المتوسط. تتميز بفسيفساء مذهلة للعذراء السوداء. رمز جميل للتراث المتعدد الثقافات في الجزائر.",
    badge: "⛪ Byzantine Basilica — 1872",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=85",
    hours: "08:00 – 17:00",
    tip: "Accessible via the Algiers cable car (téléphérique) for a spectacular approach over the bay — combine with a visit to the nearby Bouzaréah quarter",
  },
  {
    id: "postoffice",
    icon: Mail,
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    iconBg: "bg-violet-500",
    nameEn: "Central Post Office (Grande Poste)",
    nameFr: "Grande Poste d'Alger",
    nameAr: "البريد المركزي بالجزائر",
    descEn: "Built in 1910, the Grande Poste is Algiers' most iconic architectural landmark — a masterpiece blending French colonial grandeur with Moorish-Andalusian ornamental art. Its white facade adorned with horseshoe arches, geometric tilework, and the Arabic inscription above the entrance makes it the most photographed building in central Algiers.",
    descFr: "Construite en 1910, la Grande Poste est le monument architectural le plus emblématique d'Alger — un chef-d'œuvre mêlant grandeur coloniale française et art ornemental mauresque-andalou.",
    descAr: "بُني عام 1910، البريد المركزي هو أكثر المباني شهرة في الجزائر العاصمة — تحفة تجمع الطراز الاستعماري الفرنسي مع الزخارف الأندلسية المورية. واجهته البيضاء بأقواسها الحدوية والكتابة العربية فوق المدخل تجعله الأكثر تصويراً في وسط العاصمة.",
    badge: "🏛️ Built 1910 — French-Moorish Style",
    image: "https://images.unsplash.com/photo-1569778794888-0fad2c8bdab0?w=800&q=85",
    hours: "08:00 – 18:00 (Mon–Sat)",
    tip: "Visit in the morning when light hits the white facade — the square in front is Algiers' best people-watching spot. Go inside to see the original ornate interior",
  },
];

const QUICK_FACTS = [
  { icon: MapPin, label: "Location", value: "Mediterranean Coast" },
  { icon: Landmark, label: "Casbah UNESCO", value: "Heritage since 1992" },
  { icon: Building2, label: "Population", value: "4.7 million" },
  { icon: Clock, label: "Best Season", value: "Apr – Jun & Sep – Nov" },
  { icon: Sun, label: "Nickname", value: "El Bahdja (البهجة)" },
  { icon: Navigation, label: "Transport", value: "Metro + Tram + Téléphérique" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.09, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function AlgiersPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [activeAttr, setActiveAttr] = useState("casbah");
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    api.listings.list({ limit: 100, page: 1 }).then((r) => {
      setListings(r.data.filter((l) => l.city === "Algiers"));
    }).catch(() => {});
  }, []);

  const getName = (l: ApiListing) =>
    lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  const hotels = listings.filter((l) => l.type === "hotel");
  const restaurants = listings.filter((l) => l.type === "restaurant");
  const guides = listings.filter((l) => l.type === "guide");
  const attractions = listings.filter((l) => l.type === "attraction");

  const active = ATTRACTIONS.find((a) => a.id === activeAttr) ?? ATTRACTIONS[0];
  const attrName = lang === "fr" ? active.nameFr : lang === "ar" ? active.nameAr : active.nameEn;
  const attrDesc = lang === "fr" ? active.descFr : lang === "ar" ? active.descAr : active.descEn;

  const heroSrc = heroError
    ? "https://images.unsplash.com/photo-1541654099895-d35cd5a572b3?w=1600&q=90"
    : ALGIERS_HERO;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] max-h-[900px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroSrc}
            alt="Algiers — El Bahdja, Algeria's capital on the Mediterranean"
            className="w-full h-full object-cover"
            onError={() => setHeroError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 to-transparent" />
        </div>

        {/* Breadcrumb */}
        <div className="relative z-10 pt-6 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 text-white/60 text-xs font-semibold">
              <Link href="/" className="hover:text-white transition-colors">DzTour</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/search" className="hover:text-white transition-colors">Destinations</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">Algiers</span>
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
                    🏛️ UNESCO Casbah
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🌊 Mediterranean Capital
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🕌 World's 3rd Largest Mosque
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🏙️ El Bahdja — البهجة
                  </span>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-none mb-3 tracking-tight">
                  Algiers
                </h1>
                <p className="text-lg sm:text-2xl font-semibold text-amber-300 mb-4">
                  الجزائر العاصمة — قلب الجزائر النابض
                </p>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed mb-8">
                  مدينة تجمع الطابع العثماني والفرنسي والعصري، إطلالة بحرية رائعة، القصبة المصنفة يونسكو، جامع الجزائر الأعظم، وأجواء ثقافية وتاريخية لا مثيل لها في شمال إفريقيا.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link href="/search?city=Algiers" className="inline-flex items-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-sm transition-all shadow-2xl shadow-amber-500/40 active:scale-95">
                    <Navigation className="w-4 h-4" /> Explore Algiers
                  </Link>
                  <Link href="/map" className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-sm border border-white/30 transition-all active:scale-95">
                    <MapPin className="w-4 h-4" /> View on Map
                  </Link>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=36.7538,3.0588"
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
                  <fact.icon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{fact.label}</p>
                <p className="text-xs font-black text-gray-900 dark:text-white leading-tight">{fact.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ATTRACTIONS ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-3">
              معالم الجزائر العاصمة
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
              Discover Algiers' Landmarks
            </h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Six extraordinary sites — from the UNESCO Casbah to the world's tallest minaret and colonial masterpieces
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-[360px_1fr] gap-6">
            {/* Tab list */}
            <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {ATTRACTIONS.map((attr) => (
                <button
                  key={attr.id}
                  onClick={() => setActiveAttr(attr.id)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-start transition-all shrink-0 w-[220px] lg:w-auto border ${
                    activeAttr === attr.id
                      ? `bg-gradient-to-r ${attr.color} text-white shadow-lg border-transparent`
                      : `bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 ${attr.border}`
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${activeAttr === attr.id ? "bg-white/20" : attr.iconBg}`}>
                    <attr.icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black leading-tight line-clamp-1">
                      {lang === "ar" ? attr.nameAr : lang === "fr" ? attr.nameFr : attr.nameEn}
                    </p>
                    <p className={`text-[10px] mt-0.5 font-semibold ${activeAttr === attr.id ? "text-white/70" : "text-gray-400"}`}>
                      {attr.hours}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Detail card */}
            <motion.div
              key={activeAttr}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800"
            >
              <div className="relative h-64 sm:h-72 overflow-hidden">
                <img src={active.image} alt={attrName} className="w-full h-full object-cover" loading="lazy" />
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
                    href="/search?city=Algiers"
                    className={`ms-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r ${active.color} hover:opacity-90 transition-opacity`}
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
            📸 Algiers Through the Lens
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { src: ALGIERS_HERO, caption: "Algiers — El Bahdja on the Mediterranean" },
              { src: "https://images.unsplash.com/photo-1591543860590-4fe4dfde2441?w=600&q=80", caption: "Casbah of Algiers — UNESCO Medina" },
              { src: "https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=600&q=80", caption: "Grande Mosquée — World's Tallest Minaret" },
              { src: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80", caption: "Maqam Echahid — Martyrs' Memorial" },
            ].map((photo, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className={`relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 ${i === 0 ? "col-span-2 h-56 sm:h-64" : "h-32 sm:h-40"}`}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541654099895-d35cd5a572b3?w=600&q=80"; }}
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
      {(hotels.length > 0 || restaurants.length > 0 || guides.length > 0 || attractions.length > 0) && (
        <section className="py-16 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-3">
                Book in Algiers
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
                Hotels, Restaurants & Local Guides
              </h2>
            </motion.div>

            {attractions.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-amber-500 rounded-xl flex items-center justify-center">
                    <Landmark className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Attractions & Historic Sites</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {attractions.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}

            {hotels.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-indigo-500 rounded-xl flex items-center justify-center">
                    <Hotel className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Hotels & Apartments</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hotels.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}

            {restaurants.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-500 rounded-xl flex items-center justify-center">
                    <UtensilsCrossed className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Restaurants & Cafés</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {restaurants.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}

            {guides.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center">
                    <Compass className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Local Guides</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {guides.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── WHY ALGIERS ── */}
      <section className="py-16 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-amber-600 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-4">
                لماذا الجزائر العاصمة
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5">
                البهجة — بين التاريخ والحداثة
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                الجزائر العاصمة مدينة فريدة تجمع عبر طبقاتها التاريخية: الجزائر الأمازيغية، الفينيقية، الرومانية، العربية-الأندلسية، العثمانية، الاستعمارية الفرنسية، والمدينة العصرية الحديثة — كل ذلك على شاطئ البحر المتوسط.
              </p>
              <div className="space-y-4">
                {[
                  { icon: "🏛️", title: "Casbah UNESCO (since 1992)", desc: "Living medina with 1,000-year history — Ottoman palaces and Andalusian gardens" },
                  { icon: "🕌", title: "World's 3rd Largest Mosque", desc: "265m minaret — the tallest in the world, a new icon of Islamic architecture" },
                  { icon: "🕊️", title: "Martyrs' Memorial (Maqam Echahid)", desc: "Symbol of the Liberation War — panoramic 360° view over the capital and sea" },
                  { icon: "🌿", title: "El Hamma Botanical Garden", desc: "One of the world's finest — 3,000 species on 32 hectares since 1832" },
                  { icon: "🚠", title: "Cable Car (Téléphérique)", desc: "Spectacular aerial ride from the city centre to Notre-Dame d'Afrique" },
                  { icon: "🌊", title: "Mediterranean Seafront", desc: "30km of coastline — beaches, marinas, seafood restaurants, sunset promenades" },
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
                  src={ALGIERS_HERO}
                  alt="Algiers cityscape"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541654099895-d35cd5a572b3?w=800&q=85"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 start-4 end-4">
                  <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">Algiers, Algeria</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-[10px] text-gray-500 ms-1">Capital • 4.7M people</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -end-4 w-20 h-20 bg-amber-500 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white rotate-6">
                <span className="text-2xl">🏙️</span>
                <span className="text-[9px] font-black text-center leading-tight mt-1">El<br/>Bahdja</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="relative overflow-hidden py-16 px-4 sm:px-6">
        <div className="absolute inset-0">
          <img
            src={ALGIERS_HERO}
            alt="Algiers"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541654099895-d35cd5a572b3?w=1600&q=80"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto text-white">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-black text-amber-400 uppercase tracking-widest mb-4">
              Plan Your Algiers Trip
            </span>
            <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">
              Ready to Discover El Bahdja?
            </h2>
            <p className="text-white/80 text-base sm:text-lg mb-8 leading-relaxed">
              Book the best hotels in Algiers, find experienced local guides for the Casbah and beyond, explore the city's iconic landmarks — all through DzTour.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/search?city=Algiers" className="inline-flex items-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black transition-all shadow-2xl shadow-amber-500/30 active:scale-95">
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
    : "https://images.unsplash.com/photo-1541654099895-d35cd5a572b3?w=400&q=75";

  return (
    <motion.div custom={index} initial="hidden" whileInView="visible" viewport={{ once: true }}
      variants={{ hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" as const } }) }}>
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
                <Phone className="w-3 h-3" /><span>{listing.phone}</span>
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
