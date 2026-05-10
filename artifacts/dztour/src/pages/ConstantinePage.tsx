import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Landmark, Waves, MapPin, Star, ChevronRight,
  Navigation, Hotel, UtensilsCrossed, Compass, Clock, Phone,
  Sun, ExternalLink, Building2, BookOpen, Music, Mountain,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";

const CONSTANTINE_HERO = `${import.meta.env.BASE_URL}constantine-hero.jpg`;

/* ─── Attractions ─── */
const ATTRACTIONS = [
  {
    id: "sididmcid",
    icon: Waves,
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    iconBg: "bg-violet-500",
    nameEn: "Sidi M'Cid Bridge — 175m Above the Gorge",
    nameFr: "Pont Sidi M'Cid — 175m au-dessus du ravin",
    nameAr: "جسر سيدي مسيد — 175م فوق الوادي",
    descEn: "Algeria's most iconic bridge and one of the highest suspension bridges in the world. Built between 1909 and 1912, Sidi M'Cid spans the Rhumel gorge at a vertiginous 175 metres. Walking across it at sunset — with the city's lights beginning to flicker below and the gorge plunging into shadow — is one of Algeria's most unforgettable experiences.",
    descFr: "Le pont le plus emblématique d'Algérie et l'un des ponts suspendus les plus hauts du monde. Construit entre 1909 et 1912, Sidi M'Cid enjambe le ravin du Rhumel à 175 mètres de hauteur vertigineuse.",
    descAr: "أشهر جسر في الجزائر وأحد أعلى الجسور المعلقة في العالم. بُني بين 1909 و1912، يمتد جسر سيدي مسيد فوق وادي الرمال على ارتفاع 175 متراً مذهلاً. العبور فوقه عند الغروب وأضواء المدينة تبدأ بالوميض من الأسفل تجربة لا تُنسى في الجزائر.",
    badge: "🌉 Built 1912 — 175m Suspension Bridge",
    image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=85",
    hours: "Always open",
    tip: "Cross it at sunset — the gorge plunges into shadow while the city glows gold above. Don't look down if you have vertigo!",
  },
  {
    id: "rhumel",
    icon: Mountain,
    color: "from-teal-500 to-cyan-600",
    bg: "bg-teal-50 dark:bg-teal-950/30",
    border: "border-teal-200 dark:border-teal-800",
    iconBg: "bg-teal-500",
    nameEn: "Rhumel Gorge (Wadi El Rmal)",
    nameFr: "Gorges du Rhumel (Wadi El Rmal)",
    nameAr: "وادي الرمال — الوادي الطبيعي العميق",
    descEn: "The natural wonder that makes Constantine unique — a dramatic 175-metre-deep gorge carved by the Rhumel river that cuts straight through the heart of the city. Constantine is built on a mesa completely surrounded by this gorge on three sides, which is why it was called the 'City Suspended in the Air' by ancient travellers. The views from any of the seven bridges are extraordinary.",
    descFr: "La merveille naturelle qui rend Constantine unique — un ravin dramatique de 175 mètres de profondeur creusé par le fleuve Rhumel qui traverse le cœur de la ville.",
    descAr: "عجيبة الطبيعة التي تجعل قسنطينة فريدة من نوعها — وادٍ طبيعي عمقه 175 متراً نحته نهر الرمال يخترق قلب المدينة. قسنطينة مبنية على هضبة صخرية محاطة بهذا الوادي من ثلاثة جهات، لذا وصفها المسافرون القدماء بـ 'المدينة المعلقة في الهواء'.",
    badge: "🏔️ 175m Natural Gorge — 2,500 Year Old City",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=85",
    hours: "Always open",
    tip: "The best viewpoints are from Sidi M'Cid bridge and from the Vieux Rocher area — arrive at dusk when the gorge walls turn amber and the city lights up",
  },
  {
    id: "beypalace",
    icon: Landmark,
    color: "from-amber-500 to-orange-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-500",
    nameEn: "Ahmed Bey Palace",
    nameFr: "Palais du Bey Ahmed",
    nameAr: "قصر الباي أحمد",
    descEn: "The most splendid Ottoman palace in Algeria — built in the 1820s for Ahmed Bey, the last Bey of Constantine. A masterpiece of Moorish-Andalusian craftsmanship: hand-carved plasterwork ceilings, luminous zellij tilework, cedar wood doors, and marble fountains in elegant courtyards. It was deliberately built to rival the greatest palaces of Istanbul and Andalusia.",
    descFr: "Le palais ottoman le plus splendide d'Algérie — construit dans les années 1820 pour Ahmed Bey, le dernier Bey de Constantine. Un chef-d'œuvre d'artisanat mauresque-andalou.",
    descAr: "أرقى قصر عثماني في الجزائر — بُني في عشرينيات القرن التاسع عشر لأحمد باي، آخر بايات قسنطينة. تحفة معمارية مورية-أندلسية: أسقف منحوتة يدوياً من الجبس، بلاط زليج مضيء، أبواب من خشب الأرز، ونوافير رخامية في فناءات أنيقة.",
    badge: "🏛️ 1820s Ottoman-Moorish Masterpiece",
    image: "https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800&q=85",
    hours: "09:00 – 16:30",
    tip: "Look up at the carved plaster ceilings in the main reception hall — each panel is unique and took master craftsmen years to complete. Photography is permitted",
  },
  {
    id: "mosque",
    icon: Landmark,
    color: "from-indigo-500 to-blue-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/30",
    border: "border-indigo-200 dark:border-indigo-800",
    iconBg: "bg-indigo-500",
    nameEn: "Emir Abdelkader Mosque & University",
    nameFr: "Mosquée Émir Abdelkader & Université Islamique",
    nameAr: "مسجد الأمير عبد القادر والجامعة الإسلامية",
    descEn: "One of the largest and most beautiful mosques in Algeria — a monumental work of contemporary Islamic architecture inaugurated in 1994. Its two soaring minarets at 107 metres dominate the Constantine skyline. The adjacent Islamic University of Constantine is one of the foremost institutions of Quranic and Islamic legal studies in North Africa.",
    descFr: "L'une des plus grandes et plus belles mosquées d'Algérie — une œuvre monumentale d'architecture islamique contemporaine inaugurée en 1994. Ses deux minarets à 107 mètres dominent le skyline de Constantine.",
    descAr: "من أكبر وأجمل المساجد في الجزائر — عمل معماري إسلامي معاصر افتُتح عام 1994. مئذنتاه الشاهقتان على ارتفاع 107 أمتار تهيمنان على أفق قسنطينة. الجامعة الإسلامية المجاورة هي من أبرز مؤسسات الدراسات القرآنية والفقهية في شمال أفريقيا.",
    badge: "🕌 107m Twin Minarets — Est. 1994",
    image: "https://images.unsplash.com/photo-1591642822879-2d25d2c1ccfb?w=800&q=85",
    hours: "Open for prayers (exterior anytime)",
    tip: "View the twin minarets from the Place des Martyrs at night when they are lit up — the reflection in the fountain pool is stunning",
  },
  {
    id: "cirta",
    icon: BookOpen,
    color: "from-rose-500 to-pink-600",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-800",
    iconBg: "bg-rose-500",
    nameEn: "Cirta Museum of Antiquities",
    nameFr: "Musée des Antiquités de Cirta",
    nameAr: "متحف سيرتا للآثار — أقدم متحف في الجزائر",
    descEn: "Algeria's oldest museum, founded in 1853 in a beautiful French colonial building. Its extraordinary collections span 3,000 years — Numidian royal jewellery from Massinissa's era, Roman mosaics from ancient Cirta, Byzantine bronzes, Ottoman artefacts, and pre-Roman rock art. Named after the ancient Numidian name for Constantine: Cirta, capital of the Numidian kingdom.",
    descFr: "Le plus ancien musée d'Algérie, fondé en 1853 dans un beau bâtiment colonial français. Ses collections extraordinaires couvrent 3 000 ans — bijoux royaux numides de l'ère de Massinissa, mosaïques romaines.",
    descAr: "أقدم متحف في الجزائر، تأسس عام 1853 في مبنى استعماري فرنسي جميل. مجموعاته الاستثنائية تمتد عبر 3000 سنة — مجوهرات ملكية نوميدية من عصر ماسينيسا، فسيفساء رومانية من سيرتا القديمة، تحف بيزنطية وعثمانية وفن صخري ما قبل الروماني.",
    badge: "🏺 Algeria's Oldest Museum — Founded 1853",
    image: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?w=800&q=85",
    hours: "09:00 – 17:00 (Tue–Sun)",
    tip: "Ask the curator about the Massinissa royal collection — the gold jewellery from the 2nd century BC Numidian kingdom is spectacular and rarely highlighted in guidebooks",
  },
  {
    id: "oldcity",
    icon: Music,
    color: "from-emerald-500 to-green-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-500",
    nameEn: "Old Medina & El Kantara Bridge",
    nameFr: "Vieille Médina & Pont El Kantara",
    nameAr: "المدينة القديمة وجسر القنطرة",
    descEn: "Constantine's historic soul — a labyrinth of Ottoman-era alleys, traditional coppersmith workshops, embroidery ateliers, and coffee houses where the haunting melodies of Malouf Andalusian music drift from every doorway. At its edge stands El Kantara bridge, first built by the Romans 2,000 years ago. Constantine was named Arab Cultural Capital of the World in 2015.",
    descFr: "L'âme historique de Constantine — un labyrinthe de ruelles ottomanes, d'ateliers de chaudronnerie, d'ateliers de broderie et de cafés où les mélodies envoûtantes de la musique andalouse Malouf flottent de chaque porte.",
    descAr: "روح قسنطينة التاريخية — متاهة من الأزقة العثمانية وورش النحاسين وأتيليهات التطريز والمقاهي حيث تتسرب ألحان الموسيقى الأندلسية المالوف من كل باب. عند حدودها يقف جسر القنطرة الذي بناه الرومان قبل 2000 عام. قسنطينة عاصمة الثقافة العربية 2015.",
    badge: "🎵 Malouf Music Capital — Arab Culture 2015",
    image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&q=85",
    hours: "Medina: daily / El Kantara: always open",
    tip: "Ask a local to take you to a Malouf music café in the old medina — this ancient Andalusian musical tradition is only preserved in Constantine and a handful of other Algerian cities",
  },
];

const QUICK_FACTS = [
  { icon: MapPin, label: "Location", value: "NE Algeria" },
  { icon: Waves, label: "Famous For", value: "7 Suspension Bridges" },
  { icon: Building2, label: "Founded", value: "2,500+ Years Ago" },
  { icon: Clock, label: "Best Season", value: "Apr – Jun & Sep – Nov" },
  { icon: Music, label: "Culture", value: "Malouf Music Capital" },
  { icon: Sun, label: "Nickname", value: "City of Bridges" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.09, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function ConstantinePage() {
  const { i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [activeAttr, setActiveAttr] = useState("sididmcid");
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    api.listings.list({ limit: 100, page: 1 }).then((r) => {
      setListings(r.data.filter((l) => l.city === "Constantine"));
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
    ? "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1600&q=90"
    : CONSTANTINE_HERO;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] max-h-[900px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroSrc}
            alt="Constantine — City of Suspended Bridges over the Rhumel Gorge"
            className="w-full h-full object-cover"
            onError={() => setHeroError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
        </div>

        {/* Breadcrumb */}
        <div className="relative z-10 pt-6 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 text-white/60 text-xs font-semibold">
              <Link href="/" className="hover:text-white transition-colors">DzTour</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/search" className="hover:text-white transition-colors">Destinations</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">Constantine</span>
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-600 text-white text-xs font-black rounded-full shadow-lg">
                    🌉 7 Suspension Bridges
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🏔️ 175m Rhumel Gorge
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🎵 Malouf Music Capital
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🏺 Ancient Cirta — 2,500 Years
                  </span>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-none mb-3 tracking-tight">
                  Constantine
                </h1>
                <p className="text-lg sm:text-2xl font-semibold text-violet-300 mb-4">
                  قسنطينة — مدينة الجسور المعلقة
                </p>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed mb-8">
                  واحدة من أقدم وأجمل المدن في الجزائر، تقع على هضبة صخرية مذهلة فوق وادي الرمال العميق. سيرتا القديمة، قصر الباي، الجسور المعلقة، وأسواق المالوف الأندلسية التي لا مثيل لها في العالم.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link href="/search?city=Constantine" className="inline-flex items-center gap-2 px-6 py-3.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-black text-sm transition-all shadow-2xl shadow-violet-600/40 active:scale-95">
                    <Navigation className="w-4 h-4" /> Explore Constantine
                  </Link>
                  <Link href="/map" className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-sm border border-white/30 transition-all active:scale-95">
                    <MapPin className="w-4 h-4" /> View on Map
                  </Link>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=36.3650,6.6147"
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
                <div className="w-9 h-9 bg-violet-50 dark:bg-violet-950/40 rounded-xl flex items-center justify-center">
                  <fact.icon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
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
            <span className="inline-block text-xs font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest bg-violet-50 dark:bg-violet-950/40 px-4 py-1.5 rounded-full mb-3">
              معالم قسنطينة
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
              Discover Constantine's Wonders
            </h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Six extraordinary experiences — from vertiginous bridges over the gorge to 2,500-year-old Numidian heritage and Andalusian music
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
                  <Sun className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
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
                    href="/search?city=Constantine"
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
            📸 Constantine Through the Lens
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { src: CONSTANTINE_HERO, caption: "Constantine — City of Suspended Bridges" },
              { src: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=600&q=80", caption: "Sidi M'Cid Bridge — 175m above the gorge" },
              { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", caption: "Rhumel Gorge — Natural Wonder" },
              { src: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=600&q=80", caption: "Ottoman Medina & El Kantara Bridge" },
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
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=600&q=80"; }}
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
              <span className="inline-block text-xs font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest bg-violet-50 dark:bg-violet-950/40 px-4 py-1.5 rounded-full mb-3">
                Book in Constantine
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
                Hotels, Restaurants & Local Guides
              </h2>
            </motion.div>

            {attractions.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center">
                    <Waves className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Bridges, Gorge & Historic Sites</h3>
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Hotels with Gorge Views</h3>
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Restaurants & Traditional Cuisine</h3>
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Bridge & Heritage Guides</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {guides.map((l, i) => <ListingCard key={l.id} listing={l} name={getName(l)} index={i} />)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── WHY CONSTANTINE ── */}
      <section className="py-16 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-violet-600 uppercase tracking-widest bg-violet-50 dark:bg-violet-950/40 px-4 py-1.5 rounded-full mb-4">
                لماذا قسنطينة
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5">
                سيرتا — أقدم مدن الجزائر
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                قسنطينة مدينة لا مثيل لها في شمال أفريقيا — مبنية على هضبة صخرية شبه معزولة فوق وادٍ عمقه 175 متراً، ربطتها الحضارات المتعاقبة بسبعة جسور معلقة. من سيرتا النوميدية إلى المدينة العثمانية إلى عاصمة الثقافة العربية 2015.
              </p>
              <div className="space-y-4">
                {[
                  { icon: "🌉", title: "7 Suspension Bridges", desc: "Each bridge a different era — Roman, Ottoman, French, modern — spanning a 175m natural gorge" },
                  { icon: "🏔️", title: "Rhumel Gorge — Natural Wonder", desc: "A 175m-deep gorge that runs through the city — unlike anything else in the Arab world" },
                  { icon: "🏛️", title: "Ahmed Bey Palace", desc: "Algeria's finest Ottoman palace — carved plasterwork and zellij tiles from the 1820s" },
                  { icon: "🎵", title: "Malouf Music — Living Tradition", desc: "Andalusian classical music preserved intact since the 15th century — Constantine is its world capital" },
                  { icon: "🏺", title: "2,500 Years of History", desc: "Numidian Cirta → Roman → Byzantine → Arab → Ottoman → French → Algerian" },
                  { icon: "🎓", title: "Arab Cultural Capital 2015", desc: "Named by the Arab League — Constantine's arts, crafts, and music lead the Arab world" },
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
                  src={CONSTANTINE_HERO}
                  alt="Constantine — City of Bridges"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&q=85"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 start-4 end-4">
                  <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center shrink-0">
                      <Waves className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">Constantine, Algeria</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-[10px] text-gray-500 ms-1">City of Bridges • 2,500 years</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -end-4 w-20 h-20 bg-violet-600 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white rotate-6">
                <span className="text-2xl">🌉</span>
                <span className="text-[9px] font-black text-center leading-tight mt-1">7 Bridges<br/>Over Gorge</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="relative overflow-hidden py-16 px-4 sm:px-6">
        <div className="absolute inset-0">
          <img
            src={CONSTANTINE_HERO}
            alt="Constantine"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1600&q=80"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto text-white">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-black text-violet-400 uppercase tracking-widest mb-4">
              Plan Your Constantine Trip
            </span>
            <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">
              Ready to Walk the Bridges of Constantine?
            </h2>
            <p className="text-white/80 text-base sm:text-lg mb-8 leading-relaxed">
              Book a gorge-view hotel, join a bridge tour guide, taste Constantinois cuisine, and explore 2,500 years of history — all through DzTour.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/search?city=Constantine" className="inline-flex items-center gap-2 px-6 py-3.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-black transition-all shadow-2xl shadow-violet-600/30 active:scale-95">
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
    attraction: "bg-violet-600", car_rental: "bg-teal-500", taxi: "bg-yellow-500",
    emergency: "bg-red-600", airbnb: "bg-pink-500",
  };

  const imgSrc = listing.imageUrl && !listing.imageUrl.startsWith("/dztour/images/")
    ? listing.imageUrl
    : "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=75";

  return (
    <motion.div custom={index} initial="hidden" whileInView="visible" viewport={{ once: true }}
      variants={{ hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" as const } }) }}>
      <Link href={`/place/${listing.id}`} className="block group">
        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="relative h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img src={imgSrc} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className={`absolute top-3 start-3 px-2 py-0.5 rounded-full text-[10px] font-black text-white ${TYPE_COLORS[listing.type] ?? "bg-violet-600"}`}>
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
                <span className="ms-auto text-xs font-black text-violet-600 dark:text-violet-400">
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
              <span className="text-xs font-black text-violet-600 dark:text-violet-400 flex items-center gap-0.5">
                View Details <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
