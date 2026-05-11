import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Landmark, Waves, MapPin, Star, ChevronRight,
  Navigation, Hotel, UtensilsCrossed, Compass, Clock, Phone,
  Sun, ExternalLink, Building2, Trees, BookOpen, Music,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";

const ORAN_HERO = `${import.meta.env.BASE_URL}oran-hero.jpg`;

/* ─── Attractions ─── */
const ATTRACTIONS = [
  {
    id: "santacruz",
    icon: Landmark,
    color: "from-amber-500 to-orange-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-500",
    nameEn: "Fort & Chapel Santa Cruz",
    nameFr: "Fort & Chapelle Santa Cruz",
    nameAr: "قلعة وكنيسة سانتا كروز",
    descEn: "The undisputed symbol of Oran — a spectacular 16th-century Spanish fortress perched atop Murdjadjo mountain at 420m. The views from the top are breathtaking: the entire city of Oran, the Bay of Mers El Kébir, and on clear days, the Spanish coast. The adjacent Chapel of Santa Cruz is one of Algeria's most photographed monuments.",
    descFr: "Le symbole incontesté d'Oran — une spectaculaire forteresse espagnole du XVIe siècle perchée au sommet du mont Murdjadjo à 420m. Les vues depuis le sommet sont à couper le souffle : toute la ville d'Oran, la baie de Mers El Kébir.",
    descAr: "الرمز الأكثر تعبيراً عن وهران — قلعة إسبانية رائعة من القرن السادس عشر تعلو جبل مرجاجو على ارتفاع 420م. المنظر من القمة مذهل: كل مدينة وهران وخليج مرسى الكبير والساحل الإسباني في الأيام الصافية.",
    badge: "🏰 16th Century Spanish Fort",
    image: "https://images.unsplash.com/photo-1564507004663-b6a93ca63c63?w=800&q=85",
    hours: "09:00 – 17:00",
    tip: "Take the télécabine (cable car) up from Aïn El Turk — it's half the journey and twice the fun. Go early to beat the haze for the clearest views to Spain",
  },
  {
    id: "seafront",
    icon: Waves,
    color: "from-cyan-500 to-blue-600",
    bg: "bg-cyan-50 dark:bg-cyan-950/30",
    border: "border-cyan-200 dark:border-cyan-800",
    iconBg: "bg-cyan-500",
    nameEn: "Oran Seafront & Corniche",
    nameFr: "Front de Mer & Corniche d'Oran",
    nameAr: "الواجهة البحرية وكورنيش وهران",
    descEn: "Oran's jewel — a sweeping Mediterranean seafront promenade with panoramic views of the bay. At sunset the sky turns gold over the water, the cafés fill with the Oran evening crowd, and the salty sea air mixes with the sound of rai music drifting from the terraces. One of North Africa's liveliest waterfront experiences.",
    descFr: "Le joyau d'Oran — une vaste promenade en bord de mer méditerranéen avec des vues panoramiques sur la baie. Au coucher du soleil, le ciel devient doré sur l'eau et les cafés se remplissent de la foule du soir.",
    descAr: "جوهرة وهران — كورنيش بحري واسع على البحر المتوسط بمناظر بانورامية على الخليج. عند الغروب يتحول السماء ذهبية فوق الماء والمقاهي تمتلئ بسكان وهران.",
    badge: "🌅 Mediterranean Sunset Promenade",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=85",
    hours: "Always open",
    tip: "Stay for the Oran sunset — arrive at the corniche around 7pm and find a café terrace. The light over the bay is extraordinary. Don't miss the fresh-grilled sardines from the nearby stalls",
  },
  {
    id: "ibnadis",
    icon: Trees,
    color: "from-emerald-500 to-green-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-500",
    nameEn: "Promenade Ibn Badis",
    nameFr: "Promenade Ibn Badis",
    nameAr: "ممشى ابن باديس",
    descEn: "Oran's most romantic promenade — a beautifully landscaped coastal walkway lined with palm trees, flower gardens, and Mediterranean viewpoints. Perfect for a slow evening stroll with families, couples, and locals watching the sunset over the coastline. The greenery and sea air make it the most peaceful spot in the city.",
    descFr: "La promenade la plus romantique d'Oran — une magnifique promenade côtière paysagée bordée de palmiers, de jardins fleuris et de belvédères méditerranéens.",
    descAr: "أجمل ممشى في وهران — طريق ساحلي مزروع بالنخيل والحدائق الزهرية ومواقع الاستراحة المطلة على البحر المتوسط. مثالي للتنزه المسائي مع العائلة والأصدقاء.",
    badge: "🌴 Romantic Coastal Walkway",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=85",
    hours: "Always open",
    tip: "Visit in the late afternoon — the promenade comes alive with families, ice cream vendors, and street musicians as the heat of the day fades",
  },
  {
    id: "mosque",
    icon: Landmark,
    color: "from-indigo-500 to-blue-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/30",
    border: "border-indigo-200 dark:border-indigo-800",
    iconBg: "bg-indigo-500",
    nameEn: "Mosque Abdelhamid Ben Badis",
    nameFr: "Mosquée Abdelhamid Ben Badis",
    nameAr: "مسجد عبد الحميد بن باديس",
    descEn: "One of Oran's most impressive modern monuments — a grand mosque of Arab-Andalusian architectural style with an ornate minaret, geometric tilework, and vast interior. Named after the great Algerian reformer and Islamic scholar Abdelhamid Ben Badis, it is one of the most beautiful places of worship in western Algeria.",
    descFr: "L'un des monuments modernes les plus impressionnants d'Oran — une grande mosquée de style arabo-andalou avec un minaret orné, des carreaux géométriques et un vaste intérieur.",
    descAr: "من أكثر المعالم الحديثة في وهران رهبةً — مسجد فخم بطراز عربي-أندلسي مع مئذنة مزخرفة وأرضية من البلاط الهندسي. سُمي باسم المصلح الإسلامي الكبير عبد الحميد بن باديس.",
    badge: "🕌 Arab-Andalusian Architecture",
    image: "https://images.unsplash.com/photo-1519817650390-64a93db51149?w=800&q=85",
    hours: "Open for prayers (exterior anytime)",
    tip: "Admire the exterior tilework and minaret at golden hour — the light reflects beautifully off the glazed ceramics",
  },
  {
    id: "museum",
    icon: BookOpen,
    color: "from-rose-500 to-pink-600",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-800",
    iconBg: "bg-rose-500",
    nameEn: "Ahmed Zabana National Museum",
    nameFr: "Musée National Ahmed Zabana",
    nameAr: "المتحف الوطني أحمد زبانة",
    descEn: "Western Algeria's finest museum, housed in a beautiful French colonial building. Its permanent collections cover prehistory, Roman Algeria, Ottoman crafts, fine arts, and the War of Liberation. Named after Oran's revolutionary hero Ahmed Zabana, the first Algerian executed by the French during the independence war.",
    descFr: "Le plus beau musée de l'Algérie occidentale, logé dans un magnifique bâtiment colonial français. Ses collections couvrent la préhistoire, l'Algérie romaine, les arts ottomans et la Guerre de Libération.",
    descAr: "أفضل متاحف غرب الجزائر، يقع في مبنى فرنسي استعماري جميل. تشمل مجموعاته الدائمة عصور ما قبل التاريخ والجزائر الرومانية والحرف العثمانية والفنون الجميلة وحرب التحرير.",
    badge: "🏛️ Fine Arts & History Museum",
    image: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800&q=85",
    hours: "09:00 – 17:00 (Tue–Sun)",
    tip: "The colonial building itself is worth the visit. Don't miss the pre-Roman artefacts room and the stunning Art Nouveau staircase",
  },
  {
    id: "place1nov",
    icon: Building2,
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    iconBg: "bg-violet-500",
    nameEn: "Place du 1er Novembre & Opera House",
    nameFr: "Place du 1er Novembre & Opéra",
    nameAr: "ساحة أول نوفمبر ودار الأوبرا",
    descEn: "The beating cultural heart of Oran — the grand 19th-century opera house (one of the finest in North Africa) overlooks the elegant Place du 1er Novembre, surrounded by beautiful French colonial architecture. The rai music capital of the world was born in the cafés around this square, making it a place of enormous cultural significance.",
    descFr: "Le cœur culturel battant d'Oran — le grand opéra du XIXe siècle (l'un des plus beaux d'Afrique du Nord) domine l'élégante Place du 1er Novembre, entourée d'une belle architecture coloniale française.",
    descAr: "القلب الثقافي النابض لوهران — دار الأوبرا الكبرى من القرن التاسع عشر (من أجمل دور الأوبرا في شمال أفريقيا) تطل على ساحة أول نوفمبر الأنيقة. مهد موسيقى الراي العالمي.",
    badge: "🎭 Rai Music Capital of the World",
    image: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800&q=85",
    hours: "Square: 24h / Opera: show nights",
    tip: "Ask locals about live rai music nights at nearby venues — Oran is where this genre was born and the live scene is unlike anything else in Algeria",
  },
];

const QUICK_FACTS = [
  { icon: MapPin, label: "Location", value: "NW Mediterranean Coast" },
  { icon: Landmark, label: "Fort Santa Cruz", value: "16th Century Spanish" },
  { icon: Music, label: "Rai Music", value: "World Capital" },
  { icon: Clock, label: "Best Season", value: "Apr – Jun & Sep – Oct" },
  { icon: Sun, label: "Nickname", value: "El Bahia — الباهية" },
  { icon: Waves, label: "Coastline", value: "Mediterranean & Atlantic" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.09, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function OranPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [activeAttr, setActiveAttr] = useState("santacruz");
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    api.listings.list({ limit: 100, page: 1 }).then((r) => {
      setListings(r.data.filter((l) => l.city === "Oran"));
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
    ? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=90"
    : ORAN_HERO;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] max-h-[900px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroSrc}
            alt="Oran — El Bahia, Mediterranean jewel of western Algeria"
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
              <span className="text-white">Oran</span>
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500 text-white text-xs font-black rounded-full shadow-lg">
                    🏰 Fort Santa Cruz
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🌊 Mediterranean Jewel
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🎵 World Rai Music Capital
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🌅 El Bahia — الباهية
                  </span>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-none mb-3 tracking-tight">
                  Oran
                </h1>
                <p className="text-lg sm:text-2xl font-semibold text-cyan-300 mb-4">
                  وهران — الباهية، لؤلؤة غرب الجزائر
                </p>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed mb-8">
                  بين البحر المتوسط والمعالم التاريخية والأجواء الأندلسية والحياة الليلية المتحركة، وهران وجهة مثالية. قلعة سانتا كروز، الكورنيش الرائع، دار الأوبرا، وعاصمة موسيقى الراي العالمية.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link href="/search?city=Oran" className="inline-flex items-center gap-2 px-6 py-3.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-2xl font-black text-sm transition-all shadow-2xl shadow-cyan-500/40 active:scale-95">
                    <Navigation className="w-4 h-4" /> Explore Oran
                  </Link>
                  <Link href="/map" className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-sm border border-white/30 transition-all active:scale-95">
                    <MapPin className="w-4 h-4" /> View on Map
                  </Link>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=35.6987,-0.6349"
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
                <div className="w-9 h-9 bg-cyan-50 dark:bg-cyan-950/40 rounded-xl flex items-center justify-center">
                  <fact.icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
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
            <span className="inline-block text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest bg-cyan-50 dark:bg-cyan-950/40 px-4 py-1.5 rounded-full mb-3">
              معالم وهران
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
              Discover Oran's Finest
            </h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Six unmissable experiences — from the hilltop Spanish fortress to the rai music square and sunset corniche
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
                  <Sun className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" />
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
                    href="/search?city=Oran"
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
            📸 Oran Through the Lens
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { src: ORAN_HERO, caption: "Oran — El Bahia on the Mediterranean" },
              { src: "https://images.unsplash.com/photo-1564507004663-b6a93ca63c63?w=600&q=80", caption: "Fort Santa Cruz — Symbol of Oran" },
              { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80", caption: "Mediterranean Seafront & Corniche" },
              { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", caption: "Place du 1er Novembre — Cultural Heart" },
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
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80"; }}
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
              <span className="inline-block text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest bg-cyan-50 dark:bg-cyan-950/40 px-4 py-1.5 rounded-full mb-3">
                Book in Oran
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Attractions & Sites</h3>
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Hotels & Seafront Resorts</h3>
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
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Restaurants & Seafood</h3>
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

      {/* ── WHY ORAN ── */}
      <section className="py-16 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-cyan-600 uppercase tracking-widest bg-cyan-50 dark:bg-cyan-950/40 px-4 py-1.5 rounded-full mb-4">
                لماذا وهران
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5">
                الباهية — روح المتوسط وعبق الأندلس
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                وهران مدينة استثنائية تجمع التراث الإسباني والعثماني والفرنسي في نسيج حي يومي. من قلعة سانتا كروز إلى كورنيش البحر، ومن دار الأوبرا إلى مهرجانات الراي — وهران مدينة تعيش ليلها بقدر ما تعيش نهارها.
              </p>
              <div className="space-y-4">
                {[
                  { icon: "🏰", title: "Fort Santa Cruz — Oran's Icon", desc: "16th-century Spanish fortress at 420m — panoramic views stretching to the Spanish coast" },
                  { icon: "🌅", title: "Mediterranean Sunsets", desc: "The corniche at dusk with the sea turning gold is among Algeria's finest views" },
                  { icon: "🎵", title: "Rai Music Capital of the World", desc: "Born in the cafés of Oran — this revolutionary Algerian music genre conquered the world" },
                  { icon: "🎭", title: "19th-Century Opera House", desc: "One of the finest in North Africa — classical concerts and cultural events year-round" },
                  { icon: "🦁", title: "City of Two Lions", desc: "The famous lion statues guard the city — symbols of Oran's fierce civic pride" },
                  { icon: "🌊", title: "Les Andalouses Beach", desc: "Oran's most beautiful beach resort — golden sand and crystal Mediterranean waters" },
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
                  src={ORAN_HERO}
                  alt="Oran El Bahia"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=85"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 start-4 end-4">
                  <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center shrink-0">
                      <Waves className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">Oran, Algeria</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-[10px] text-gray-500 ms-1">El Bahia • Rai Capital</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -end-4 w-20 h-20 bg-cyan-500 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white rotate-6">
                <span className="text-2xl">🦁</span>
                <span className="text-[9px] font-black text-center leading-tight mt-1">City of<br/>Two Lions</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="relative overflow-hidden py-16 px-4 sm:px-6">
        <div className="absolute inset-0">
          <img
            src={ORAN_HERO}
            alt="Oran"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto text-white">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-black text-cyan-400 uppercase tracking-widest mb-4">
              Plan Your Oran Trip
            </span>
            <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">
              Ready to Discover El Bahia?
            </h2>
            <p className="text-white/80 text-base sm:text-lg mb-8 leading-relaxed">
              Book seafront hotels, find a local guide for Santa Cruz, enjoy Oranais cuisine, and experience the rai music scene — all through DzTour.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/search?city=Oran" className="inline-flex items-center gap-2 px-6 py-3.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-2xl font-black transition-all shadow-2xl shadow-cyan-500/30 active:scale-95">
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
    <motion.div custom={index} initial="hidden" whileInView="visible" viewport={{ once: true }}
      variants={{ hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" as const } }) }}>
      <Link href={`/place/${listing.id}`} className="block group">
        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="relative h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img src={imgSrc} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className={`absolute top-3 start-3 px-2 py-0.5 rounded-full text-[10px] font-black text-white ${TYPE_COLORS[listing.type] ?? "bg-cyan-500"}`}>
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
                <span className="ms-auto text-xs font-black text-cyan-600 dark:text-cyan-400">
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
              <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 flex items-center gap-0.5">
                View Details <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
