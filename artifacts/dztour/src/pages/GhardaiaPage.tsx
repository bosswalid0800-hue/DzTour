import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Landmark, ShoppingBag, MapPin, Star, ChevronRight,
  Navigation, Hotel, UtensilsCrossed, Compass, Clock, Phone,
  Sun, Users, ExternalLink, Tent, Leaf, Building2,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";

const GHARDAIA_HERO = `${import.meta.env.BASE_URL}ghardaia-hero.jpg`;

/* ─── Attractions ─── */
const ATTRACTIONS = [
  {
    id: "mzab",
    icon: Landmark,
    color: "from-amber-500 to-orange-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-500",
    nameEn: "M'Zab Valley (UNESCO)",
    nameFr: "Vallée du M'Zab (UNESCO)",
    nameAr: "وادي مزاب (يونسكو)",
    descEn: "A UNESCO World Heritage Site since 1982, the M'Zab Valley contains five medieval fortified towns (ksour) built by the Ibadi Mozabites in the 10th century. The entire valley is a living museum of Islamic desert urbanism, where traditional life continues unchanged for 1,000 years.",
    descFr: "Inscrit au patrimoine mondial de l'UNESCO depuis 1982, la vallée du M'Zab contient cinq villes fortifiées médiévales (ksour) construites par les Mozabites ibadites au Xe siècle.",
    descAr: "موقع تراث عالمي لليونسكو منذ عام 1982، يضم وادي مزاب خمس مدن محصنة قديمة (قصور) بناها الإباضيون المزابيون في القرن العاشر الميلادي. الوادي بأكمله متحف حي للعمران الإسلامي الصحراوي.",
    badge: "🏛️ UNESCO World Heritage 1982",
    image: "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=800&q=85",
    hours: "Open daily",
    tip: "Hire a local Mozabite guide — they know hidden passages and stories the maps don't show",
  },
  {
    id: "beniisguen",
    icon: Building2,
    color: "from-rose-500 to-pink-600",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-800",
    iconBg: "bg-rose-500",
    nameEn: "Beni Isguen — Sacred City",
    nameFr: "Beni Isguen — La Cité Sacrée",
    nameAr: "بني يزقن — المدينة المقدسة",
    descEn: "The most sacred and perfectly preserved of the five M'Zab ksour. Entry is only permitted with a local Mozabite guide. Wander its narrow labyrinthine alleys, visit the legendary afternoon market where rugs and jewellery are auctioned, and admire architecture unchanged since the 11th century.",
    descFr: "Le plus sacré et le mieux préservé des cinq ksour du M'Zab. L'entrée n'est autorisée qu'avec un guide mozabite local. Errez dans ses ruelles labyrintiques, visitez le marché de l'après-midi.",
    descAr: "أكثر قصور وادي مزاب تقديساً وأفضلها حفاظاً. لا يُسمح بالدخول إلا بمرافقة دليل مزابي محلي. تجول في أزقتها المتشابكة الضيقة وزر السوق الشعبية الأسبوعية.",
    badge: "🕌 11th Century — Living Heritage",
    image: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=800&q=85",
    hours: "09:00 – 18:00 (guide required)",
    tip: "The afternoon auction market (around 3–5pm) is unmissable — handwoven rugs sold by bidding",
  },
  {
    id: "elatteuf",
    icon: Landmark,
    color: "from-teal-500 to-cyan-600",
    bg: "bg-teal-50 dark:bg-teal-950/30",
    border: "border-teal-200 dark:border-teal-800",
    iconBg: "bg-teal-500",
    nameEn: "El Atteuf — Oldest Ksar",
    nameFr: "El Atteuf — Le Plus Vieux Ksar",
    nameAr: "العطف — أقدم قصر في الوادي",
    descEn: "Founded in 1012 AD, El Atteuf is the oldest of the five M'Zab ksour. Its mosque features the oldest pyramidal minaret in Algeria. The town's earthen architecture demonstrates extraordinary thermal intelligence — designed to stay cool in 50°C desert summers without any modern technology.",
    descFr: "Fondé en 1012 après J.-C., El Atteuf est le plus ancien des cinq ksour du M'Zab. Sa mosquée possède le plus ancien minaret pyramidal d'Algérie.",
    descAr: "تأسست عام 1012 ميلادياً، والعطف هي أقدم قصور وادي مزاب الخمسة. تضم مسجدها مئذنة هرمية، وهي أقدم مئذنة في الجزائر.",
    badge: "🏺 Founded 1012 AD",
    image: "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800&q=85",
    hours: "Daylight hours",
    tip: "Go at sunset — the earthen walls turn golden and the view over the valley is breathtaking",
  },
  {
    id: "market",
    icon: ShoppingBag,
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    iconBg: "bg-violet-500",
    nameEn: "Ghardaia Traditional Market",
    nameFr: "Marché Traditionnel de Ghardaïa",
    nameAr: "سوق غرداية التقليدي",
    descEn: "One of Algeria's most famous Saharan markets. Browse hand-knotted Mozabite carpets with geometric Berber patterns, silver jewellery, traditional leather goods, Saharan spices, and date palm products. A vibrant living tradition with artisans working as they have for centuries.",
    descFr: "L'un des marchés sahariens les plus célèbres d'Algérie. Parcourez les tapis mozabites noués à la main avec des motifs berbères géométriques, la bijouterie en argent et les épices sahariennes.",
    descAr: "من أشهر الأسواق الصحراوية في الجزائر. تصفح السجاد المزابي المنسوج يدوياً بأنماط أمازيغية هندسية، والمجوهرات الفضية والتوابل الصحراوية.",
    badge: "🧺 Handcrafted Mozabite Rugs",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=85",
    hours: "08:00 – 13:00 & 15:00 – 19:00",
    tip: "Bargaining is expected and respected — start at half the asking price",
  },
  {
    id: "palmgrove",
    icon: Leaf,
    color: "from-emerald-500 to-green-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-500",
    nameEn: "Palm Grove Oases",
    nameFr: "Palmeraies et Oasis",
    nameAr: "الواحات وبساتين النخيل",
    descEn: "The M'Zab Valley is crisscrossed by a masterpiece of ancient hydraulic engineering — a 1,000-year-old irrigation system (foggaras) maintaining lush palm groves in the middle of the Sahara. Walk among thousands of date palms, pomegranate trees, and vegetable gardens that defy the desert.",
    descFr: "La vallée du M'Zab est parcourue par un chef-d'œuvre d'ingénierie hydraulique ancienne — un système d'irrigation millénaire (foggaras) maintenant de luxuriantes palmeraies au milieu du Sahara.",
    descAr: "وادي مزاب مشبع بنظام ري قديم عمره ألف عام (الفقارات) يحافظ على بساتين نخيل خصبة في قلب الصحراء الكبرى. تجول بين آلاف النخيل وأشجار الرمان والحدائق الخضراء التي تتحدى الصحراء.",
    badge: "🌴 Ancient Foggara Irrigation",
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=85",
    hours: "Always open",
    tip: "Visit in October–November during the date harvest — the most atmospheric time of year",
  },
  {
    id: "mosque",
    icon: Landmark,
    color: "from-indigo-500 to-blue-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/30",
    border: "border-indigo-200 dark:border-indigo-800",
    iconBg: "bg-indigo-500",
    nameEn: "Grand Mosque & Pyramidal Minaret",
    nameFr: "Grande Mosquée & Minaret Pyramidal",
    nameAr: "المسجد الكبير والمئذنة الهرمية",
    descEn: "The Grand Mosque of Ghardaia is the valley's most iconic landmark — its stepped pyramidal minaret is the symbol of M'Zab architecture and has inspired architects worldwide, including Le Corbusier who visited and wrote about it. A masterpiece of Ibadi Islamic desert design.",
    descFr: "La Grande Mosquée de Ghardaïa est le monument le plus emblématique de la vallée — son minaret pyramidal à gradins est le symbole de l'architecture du M'Zab.",
    descAr: "الجامع الكبير في غرداية هو المعلم الأكثر شهرة في الوادي — مئذنته الهرمية المدرجة هي رمز عمارة وادي مزاب وقد ألهمت المعماريين في جميع أنحاء العالم بما فيهم لو كوربوزيه.",
    badge: "🕌 Ibadi Pyramidal Minaret",
    image: "https://images.unsplash.com/photo-1591642822879-2d25d2c1ccfb?w=800&q=85",
    hours: "Open for prayers (exterior anytime)",
    tip: "Non-Muslims may view the exterior — the best view is from the hilltop across the valley",
  },
];

const QUICK_FACTS = [
  { icon: MapPin, label: "Distance from Algiers", value: "600 km south" },
  { icon: Landmark, label: "UNESCO Status", value: "Heritage since 1982" },
  { icon: Sun, label: "Best Season", value: "Oct – Apr (mild)" },
  { icon: Clock, label: "Recommended Stay", value: "2–3 days" },
  { icon: Users, label: "Culture", value: "Ibadi Mozabite" },
  { icon: Tent, label: "Type", value: "Desert + History" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.09, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function GhardaiaPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [activeAttr, setActiveAttr] = useState("mzab");
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    api.listings.list({ limit: 100, page: 1 }).then((r) => {
      setListings(r.data.filter((l) => l.city === "Ghardaia" || l.city === "Ghardaïa"));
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
    ? "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=1600&q=90"
    : GHARDAIA_HERO;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] max-h-[900px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroSrc}
            alt="Ghardaia M'Zab Valley — UNESCO World Heritage"
            className="w-full h-full object-cover"
            onError={() => setHeroError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
        </div>

        {/* Breadcrumb */}
        <div className="relative z-10 pt-6 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 text-white/60 text-xs font-semibold">
              <Link href="/" className="hover:text-white transition-colors">DzTour</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/search" className="hover:text-white transition-colors">Destinations</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">Ghardaia</span>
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500 text-white text-xs font-black rounded-full shadow-lg">
                    🏛️ UNESCO World Heritage
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    📍 600 km from Algiers
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🏜️ Saharan Desert
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🕌 Ibadi Mozabite Culture
                  </span>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-none mb-3 tracking-tight">
                  Ghardaia
                </h1>
                <p className="text-lg sm:text-2xl font-semibold text-rose-300 mb-4">
                  غرداية — جوهرة الصحراء الجزائرية
                </p>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed mb-8">
                  تعتبر غرداية من أجمل المدن الصحراوية في الجزائر، مع وادي مزاب المصنف ضمن التراث العالمي لليونسكو. اكتشف الهندسة المزابية الفريدة، الأزقة الضيقة، البيوت الطينية التقليدية، والأسواق القديمة.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link href="/search?city=Ghardaia" className="inline-flex items-center gap-2 px-6 py-3.5 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-black text-sm transition-all shadow-2xl shadow-rose-500/40 active:scale-95">
                    <Navigation className="w-4 h-4" /> Explore Ghardaia
                  </Link>
                  <Link href="/map" className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-sm border border-white/30 transition-all active:scale-95">
                    <MapPin className="w-4 h-4" /> View on Map
                  </Link>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=32.4904,3.6731"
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
                <div className="w-9 h-9 bg-rose-50 dark:bg-rose-950/40 rounded-xl flex items-center justify-center">
                  <fact.icon className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{fact.label}</p>
                <p className="text-xs font-black text-gray-900 dark:text-white leading-tight">{fact.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ATTRACTIONS (interactive tabs) ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest bg-rose-50 dark:bg-rose-950/40 px-4 py-1.5 rounded-full mb-3">
              معالم غرداية
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
              Discover M'Zab's Wonders
            </h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Six extraordinary experiences — from 1,000-year-old ksour to the ancient oasis gardens and legendary markets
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
                  <Sun className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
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
                    href="/search?city=Ghardaia"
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
            📸 Ghardaia Through the Lens
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { src: GHARDAIA_HERO, caption: "M'Zab Valley — UNESCO Ksour" },
              { src: "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=600&q=80", caption: "Ancient Desert Architecture" },
              { src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80", caption: "Saharan Palm Grove Oasis" },
              { src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80", caption: "Traditional Mozabite Market" },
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
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=600&q=80"; }}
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
              <span className="inline-block text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest bg-rose-50 dark:bg-rose-950/40 px-4 py-1.5 rounded-full mb-3">
                Book in Ghardaia
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
                Hotels, Restaurants & Local Guides
              </h2>
            </motion.div>

            {hotels.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-indigo-500 rounded-xl flex items-center justify-center">
                    <Hotel className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Hotels & Desert Camps</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hotels.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}

            {attractions.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-amber-500 rounded-xl flex items-center justify-center">
                    <Landmark className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Attractions & Sites</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {attractions.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}

            {restaurants.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-500 rounded-xl flex items-center justify-center">
                    <UtensilsCrossed className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Restaurants & Desert Cuisine</h3>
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Mozabite Local Guides</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {guides.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── WHY GHARDAIA ── */}
      <section className="py-16 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-rose-600 uppercase tracking-widest bg-rose-50 dark:bg-rose-950/40 px-4 py-1.5 rounded-full mb-4">
                لماذا غرداية
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5">
                جوهرة الصحراء الجزائرية
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                غرداية ووادي مزاب تمثل إنجازًا معماريًا وحضاريًا استثنائيًا — حيث أسس الإباضيون مجتمعًا منظمًا ومستدامًا في قلب الصحراء قبل ألف عام، ولا يزال حيًا حتى اليوم.
              </p>
              <div className="space-y-4">
                {[
                  { icon: "🏛️", title: "UNESCO World Heritage", desc: "Five ksour classified since 1982 — a living 1,000-year-old civilization" },
                  { icon: "🏘️", title: "Unique Mozabite Architecture", desc: "Earthen buildings designed for desert climate — inspiration for Le Corbusier himself" },
                  { icon: "🧺", title: "Legendary Artisan Markets", desc: "Hand-knotted Mozabite rugs, silver jewellery, and Saharan spices" },
                  { icon: "🌴", title: "Ancient Oasis Gardens", desc: "1,000-year-old foggara irrigation maintaining lush palm groves in the Sahara" },
                  { icon: "🕌", title: "Ibadi Islamic Culture", desc: "One of the world's last intact Ibadi communities — deeply conservative, deeply welcoming" },
                  { icon: "🌅", title: "Saharan Sunsets", desc: "The golden hour over M'Zab's earthen ksour is unforgettable" },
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
                  src={GHARDAIA_HERO}
                  alt="Ghardaia M'Zab"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=800&q=85"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 start-4 end-4">
                  <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">M'Zab Valley</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-[10px] text-gray-500 ms-1">UNESCO • Since 1982</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -end-4 w-20 h-20 bg-rose-500 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white rotate-6">
                <span className="text-2xl">🕌</span>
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
            src={GHARDAIA_HERO}
            alt="Ghardaia"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1600&q=80"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/75 to-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto text-white">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-black text-rose-400 uppercase tracking-widest mb-4">
              Plan Your Ghardaia Trip
            </span>
            <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">
              Ready to Explore the M'Zab Valley?
            </h2>
            <p className="text-white/80 text-base sm:text-lg mb-8 leading-relaxed">
              Book your desert hotel, find a Mozabite guide, explore the ksour, and discover Algeria's most extraordinary UNESCO destination — all through DzTour.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/search?city=Ghardaia" className="inline-flex items-center gap-2 px-6 py-3.5 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-black transition-all shadow-2xl shadow-rose-500/30 active:scale-95">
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
    : "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=400&q=75";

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
                <span className="ms-auto text-xs font-black text-rose-600 dark:text-rose-400">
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
              <span className="text-xs font-black text-rose-600 dark:text-rose-400 flex items-center gap-0.5">
                View Details <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
