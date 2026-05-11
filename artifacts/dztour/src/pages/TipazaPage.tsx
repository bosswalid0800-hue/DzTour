import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark, Waves, Mountain, MapPin, Star, ChevronRight,
  Navigation, Hotel, UtensilsCrossed, Compass, Clock, Phone,
  Camera, Anchor, Award, Shield, Sun, Users, ExternalLink,
  Tent, Fish, Binoculars, Footprints, Heart, Share2,
  TreePine, Sunset, Ship, Archive, Building2,
} from "lucide-react";
import { api, type ApiListing } from "@/lib/api";

const BASE = import.meta.env.BASE_URL;
const TIPAZA_HERO = `${BASE}tipaza-hero.jpg`;
const TIPAZA_RUINS = `${BASE}tipaza-ruins.jpg`;

/* ─── Trilingual helper ─── */
const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });
const pick = (o: { en: string; fr: string; ar: string }, lang: string) =>
  lang === "fr" ? o.fr : lang === "ar" ? o.ar : o.en;

/* ─────────────────────────────────────────────
   11 DESTINATIONS
───────────────────────────────────────────── */
const DESTINATIONS = [
  {
    id: "mausoleum",
    Icon: Award,
    color: "from-violet-500 to-purple-700",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    iconBg: "bg-violet-600",
    category: "history",
    badge: "🏺 2,100+ Years Old",
    image: `${BASE}tombeau-chretienne.jpg`,
    hours: "09:00 – 17:00",
    name: L("Tombeau de la Chrétienne", "Tombeau de la Chrétienne", "قبر المسيحية"),
    desc: L(
      "The Royal Mausoleum of Mauretania — a monumental cylindrical tower 32 meters tall and 60 meters in diameter — stands as the largest pre-Islamic monument in North Africa. Over 2,100 years old, it was the royal tomb of Numidian and Mauritanian kings Juba I and Ptolemy. Visible from miles at sea, it crowns the hilltop between Tipaza and Cherchell.",
      "Le Mausolée Royal de Maurétanie — une tour cylindrique monumentale de 32 mètres de haut — est le plus grand monument préislamique d'Afrique du Nord. Vieux de plus de 2 100 ans, il fut le tombeau royal des rois numides et mauritaniens Juba Ier et Ptolémée.",
      "المقبرة الملكية لموريتانيا — برج اسطواني ضخم ارتفاعه 32 متراً وقطره 60 متراً — هو أكبر نصب ما قبل الإسلام في شمال أفريقيا. يعود لأكثر من 2100 عام وكان مقبرة الملوك النوميديين والموريتانيين يوبا الأول وبطليموس.",
    ),
    tip: L(
      "Located 5km east on the N11 road between Tipaza and Cherchell. Sunrise visits are magical — the tower glows golden.",
      "Situé à 5km à l'est sur la route N11 entre Tipaza et Cherchell. Les visites au lever du soleil sont magiques.",
      "يقع على بُعد 5 كم شرقاً على طريق N11 بين تيبازة وشرشال. زيارات الفجر رائعة — تتوهج القبة بلون ذهبي.",
    ),
  },
  {
    id: "ruins",
    Icon: Landmark,
    color: "from-amber-500 to-orange-700",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-600",
    category: "history",
    badge: "🏛️ UNESCO World Heritage",
    image: TIPAZA_RUINS,
    hours: "08:00 – 17:30",
    name: L("Roman Ruins of Tipaza", "Ruines Romaines de Tipaza", "الآثار الرومانية لتيبازة"),
    desc: L(
      "Walk through a 1st-century Roman city perched dramatically above the Mediterranean. Explore the ancient amphitheater, Roman baths, early Christian basilicas, stone temples, and hundreds of standing columns — all with breathtaking sea views. This UNESCO World Heritage Site is one of the finest Roman archaeological sites in the world.",
      "Promenez-vous dans une ville romaine du 1er siècle surplombant la Méditerranée. Explorez l'amphithéâtre, les thermes romains, les basiliques paléochrétiennes, les temples en pierre et des centaines de colonnes dressées — avec des vues à couper le souffle sur la mer.",
      "تجول في مدينة رومانية من القرن الأول تطل بشكل درامي على البحر الأبيض المتوسط. استكشف المسرح القديم والحمامات الرومانية والكنائس المسيحية المبكرة والمعابد الحجرية والمئات من الأعمدة القائمة.",
    ),
    tip: L(
      "Best visited at sunrise when you have the ruins entirely to yourself — the golden light on the columns is breathtaking.",
      "À visiter de préférence au lever du soleil quand vous avez les ruines pour vous seul — la lumière dorée sur les colonnes est magnifique.",
      "أفضل زيارة عند الفجر حين تكون الآثار خاصة بك وحدك — الضوء الذهبي على الأعمدة رائع.",
    ),
  },
  {
    id: "park",
    Icon: TreePine,
    color: "from-green-500 to-emerald-700",
    bg: "bg-green-50 dark:bg-green-950/30",
    border: "border-green-200 dark:border-green-800",
    iconBg: "bg-green-600",
    category: "history",
    badge: "🌿 Archaeological Park",
    image: "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=900&q=85",
    hours: "08:00 – 18:00",
    name: L("Archaeological Park of Tipaza", "Parc Archéologique de Tipaza", "الحديقة الأثرية لتيبازة"),
    desc: L(
      "A vast open-air archaeological park encompassing the entire ancient city of Tipaza, stretching 2km along the Mediterranean coastline. Walk ancient Roman streets, discover hidden temples, and encounter mosaics still embedded in the earth. The park blends archaeology with natural coastal beauty for a truly unique experience.",
      "Un vaste parc archéologique à ciel ouvert englobant toute la ville antique de Tipaza, s'étendant sur 2km le long de la côte méditerranéenne. Parcourez des rues romaines antiques, découvrez des temples cachés et rencontrez des mosaïques encore dans la terre.",
      "حديقة أثرية واسعة في الهواء الطلق تضم المدينة القديمة بأكملها، تمتد لكيلومترين على طول ساحل البحر الأبيض المتوسط. امش عبر شوارع رومانية قديمة وادخل معابد مخفية واكتشف فسيفساء لا تزال مغمورة في الأرض.",
    ),
    tip: L(
      "Wear comfortable walking shoes — the park is extensive and the terrain uneven. An audio guide is available at the entrance.",
      "Portez des chaussures de marche confortables — le parc est étendu et le terrain inégal. Un audioguide est disponible à l'entrée.",
      "ارتدِ حذاء مريحاً للمشي — الحديقة واسعة والتضاريس غير منتظمة. مرشد صوتي متاح عند المدخل.",
    ),
  },
  {
    id: "museum",
    Icon: Archive,
    color: "from-rose-500 to-red-700",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-800",
    iconBg: "bg-rose-600",
    category: "culture",
    badge: "🏺 Roman & Numidian Artifacts",
    image: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=900&q=85",
    hours: "09:00 – 17:00 (closed Mon)",
    name: L("Tipaza Museum", "Musée de Tipaza", "متحف تيبازة"),
    desc: L(
      "The Tipaza Museum houses an outstanding collection of artifacts recovered from the Roman ruins — ancient mosaics, marble statues, funeral stelae, ceramics, jewelry, coins, and everyday Roman objects. The museum provides deep historical context to the archaeological sites and is essential for understanding the city's 2,000-year history.",
      "Le Musée de Tipaza abrite une remarquable collection d'artefacts des ruines romaines — mosaïques antiques, statues en marbre, stèles funéraires, céramiques, bijoux, pièces et objets romains quotidiens. Le musée offre un contexte historique profond.",
      "يضم متحف تيبازة مجموعة رائعة من القطع الأثرية المستخرجة من الآثار الرومانية — فسيفساء قديمة وتماثيل رخامية وشواهد قبور وخزفيات ومجوهرات وعملات.",
    ),
    tip: L(
      "Visit the museum before the ruins to gain historical context — the audiovisual presentations are excellent.",
      "Visitez le musée avant les ruines pour mieux contextualiser — les présentations audiovisuelles sont excellentes.",
      "زر المتحف قبل الآثار لفهم السياق التاريخي — العروض السمعية البصرية ممتازة.",
    ),
  },
  {
    id: "chenoua",
    Icon: Mountain,
    color: "from-emerald-500 to-teal-700",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-600",
    category: "nature",
    badge: "⛰️ 905m — Amazigh Culture",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=85",
    hours: "Hiking: dawn to dusk",
    name: L("Mont Chenoua", "Mont Chenoua", "جبل الشنوة"),
    desc: L(
      "A magnificent 905m peak rising directly from the Mediterranean, Mont Chenoua is home to traditional Amazigh (Berber) villages, dense cedar forests, and dramatic cliff faces. Hike the forested trails to panoramic viewpoints overlooking the entire Bay of Tipaza. In winter, the summit often sees snow — a spectacular sight above the sea.",
      "Un magnifique sommet de 905m surgissant directement de la Méditerranée, le Mont Chenoua abrite des villages amazighs traditionnels, de denses forêts de cèdres et des falaises dramatiques. Randonnée sur des sentiers forestiers avec vue panoramique.",
      "قمة رائعة ترتفع 905 متراً مباشرة من البحر الأبيض المتوسط، يضم جبل الشنوة قرى أمازيغية تقليدية وغابات أرز كثيفة وواجهات صخرية درامية. في الشتاء تغطي الثلوج القمة فوق البحر.",
    ),
    tip: L(
      "Bring water and sturdy shoes — the summit trail takes 2 hours. The drone views over the bay are extraordinary.",
      "Apportez de l'eau et des chaussures solides — le sentier du sommet prend 2 heures. Les vues drone sur la baie sont extraordinaires.",
      "اصطحب ماء وحذاء متيناً — مسار القمة يستغرق ساعتين. مشاهد الطائرة المسيّرة على الخليج استثنائية.",
    ),
  },
  {
    id: "plage-chenoua",
    Icon: Waves,
    color: "from-cyan-500 to-blue-700",
    bg: "bg-cyan-50 dark:bg-cyan-950/30",
    border: "border-cyan-200 dark:border-cyan-800",
    iconBg: "bg-cyan-600",
    category: "beach",
    badge: "🏖️ Crystal Clear Water",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=85",
    hours: "Always open",
    name: L("Plage Chenoua", "Plage Chenoua", "شاطئ الشنوة"),
    desc: L(
      "The most beloved beach in Tipaza — crystal-clear turquoise Mediterranean water, white pebble shores, and stunning views of Cap Chenoua's lighthouse. Perfect for swimming, snorkeling, and watching the sun set behind the mountain. Lined with seafood restaurants and cafes.",
      "La plage la plus appréciée de Tipaza — eaux turquoise cristallines, plages de galets blancs et vue imprenable sur le phare du Cap Chenoua. Idéale pour nager, faire du snorkeling et regarder le soleil se coucher.",
      "أجمل شواطئ تيبازة — مياه فيروزية صافية وشواطئ حصى بيضاء وإطلالات رائعة على منارة رأس الشنوة. مثالية للسباحة والغطس ومشاهدة غروب الشمس.",
    ),
    tip: L(
      "Visit in June–September for the best swimming. The northern side has the clearest water — great for snorkeling.",
      "Visitez de juin à septembre pour le meilleur bain. Le côté nord a l'eau la plus claire — idéale pour le snorkeling.",
      "زر في يونيو–سبتمبر لأفضل سباحة. الجانب الشمالي لديه أصفى المياه — رائع للغطس.",
    ),
  },
  {
    id: "plage-bleu",
    Icon: Waves,
    color: "from-blue-500 to-indigo-700",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-800",
    iconBg: "bg-blue-600",
    category: "beach",
    badge: "💎 Luxury Beach Experience",
    image: "https://images.unsplash.com/photo-1533760881669-80db4d7b341a?w=900&q=85",
    hours: "Always open",
    name: L("Plage Bleu", "Plage Bleu", "الشاطئ الأزرق"),
    desc: L(
      "A stunning secluded beach with some of the clearest blue water in Algeria. Plage Bleu offers a luxury tourism atmosphere with calm waters perfect for families, jet skiing, paddleboarding, and underwater photography. The rocky coves provide shelter from waves.",
      "Une plage isolée magnifique avec certaines des eaux les plus claires d'Algérie. Plage Bleu offre une atmosphère de tourisme de luxe avec des eaux calmes parfaites pour les familles, le jet ski, le paddleboard et la photographie sous-marine.",
      "شاطئ معزول مذهل يمتلك بعضاً من أصفى المياه الزرقاء في الجزائر. يوفر تجربة سياحية فاخرة بمياه هادئة مثالية للعائلات وقوارب السرعة والتصوير تحت الماء.",
    ),
    tip: L(
      "Access via a small path from the main road. Early morning has the calmest water — perfect for underwater photography.",
      "Accès par un petit sentier depuis la route principale. Le matin tôt a l'eau la plus calme — parfait pour la photographie sous-marine.",
      "الوصول عبر ممشى صغير من الطريق الرئيسي. الصباح الباكر لديه أهدأ المياه — مثالي للتصوير تحت الماء.",
    ),
  },
  {
    id: "mata",
    Icon: Sun,
    color: "from-orange-500 to-amber-700",
    bg: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-200 dark:border-orange-800",
    iconBg: "bg-orange-600",
    category: "beach",
    badge: "☀️ Summer Destination",
    image: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=900&q=85",
    hours: "Always open",
    name: L("Mata Beach", "Plage Mata", "شاطئ ماتا"),
    desc: L(
      "A popular summer beach known for its warm shallow waters, sandy stretches, and vibrant atmosphere. Mata Beach is perfect for families with children, offering gentle waves, beach volleyball, and easy access. Local restaurants serve freshly grilled fish steps from the shoreline.",
      "Une plage estivale populaire connue pour ses eaux chaudes peu profondes et son atmosphère animée. La plage Mata est parfaite pour les familles avec enfants, offrant des vagues douces, du beach-volley et un accès facile.",
      "شاطئ صيفي شهير معروف بمياهه الدافئة الضحلة وأجوائه الحيوية. شاطئ ماتا مثالي للعائلات ذات الأطفال، ويوفر أمواجاً هادئة وكرة شاطئ وإمكانية وصول سهلة.",
    ),
    tip: L(
      "Weekday mornings are quieter. The fish restaurant at the north end serves the freshest grilled sea bass in the area.",
      "Les matins de semaine sont plus calmes. Le restaurant de poisson au nord sert le bar grillé le plus frais de la région.",
      "صباحات أيام الأسبوع أكثر هدوءاً. مطعم السمك في الطرف الشمالي يقدم أطازج قاروص مشوي في المنطقة.",
    ),
  },
  {
    id: "fouka",
    Icon: Fish,
    color: "from-teal-500 to-cyan-700",
    bg: "bg-teal-50 dark:bg-teal-950/30",
    border: "border-teal-200 dark:border-teal-800",
    iconBg: "bg-teal-600",
    category: "beach",
    badge: "🐟 Coastal Fishing Village",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=900&q=85",
    hours: "Always open",
    name: L("Fouka Beach", "Plage de Fouka", "شاطئ فوكة"),
    desc: L(
      "A charming coastal beach near the fishing village of Fouka, known for its authentic atmosphere and proximity to local restaurants serving freshly caught seafood. The beach combines a relaxed local vibe with beautiful Mediterranean scenery and excellent snorkeling spots near the rocky outcrops.",
      "Une charmante plage côtière près du village de pêcheurs de Fouka, connue pour son atmosphère authentique et sa proximité avec des restaurants locaux servant des fruits de mer fraîchement pêchés.",
      "شاطئ ساحلي ساحر قرب قرية الصيد فوكة، معروف بأجوائه الأصيلة وقربه من المطاعم المحلية التي تقدم المأكولات البحرية الطازجة.",
    ),
    tip: L(
      "Visit on Sunday morning for the weekly fish market — incredibly fresh and great prices. Nearby restaurants are excellent.",
      "Visitez le dimanche matin pour le marché aux poissons hebdomadaire — incroyablement frais et bons prix. Les restaurants à proximité sont excellents.",
      "زر صباح الأحد لسوق السمك الأسبوعي — طازج بشكل لا يصدق وأسعار رائعة.",
    ),
  },
  {
    id: "port",
    Icon: Anchor,
    color: "from-slate-500 to-blue-700",
    bg: "bg-slate-50 dark:bg-slate-950/30",
    border: "border-slate-200 dark:border-slate-800",
    iconBg: "bg-slate-600",
    category: "culture",
    badge: "⚓ Marina & Seafood",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=85",
    hours: "Always open",
    name: L("Port of Tipaza", "Port de Tipaza", "ميناء تيبازة"),
    desc: L(
      "A charming fishing harbor and marina with colorful wooden boats, fresh seafood restaurants, and an authentic coastal atmosphere. Watch fishermen bring in the morning catch, take a boat tour along the coast, enjoy grilled sea bass and langoustines, and sip mint tea at sunset overlooking the bobbing boats.",
      "Un charmant port de pêche et marina avec des bateaux en bois colorés, des restaurants de fruits de mer frais et une atmosphère côtière authentique. Regardez les pêcheurs revenir avec la pêche du matin et faites une excursion en bateau.",
      "ميناء صيد ساحر ومرسى مع قوارب خشبية ملونة ومطاعم مأكولات بحرية طازجة وأجواء ساحلية أصيلة. شاهد الصيادين وهم يعودون بصيد الصباح.",
    ),
    tip: L(
      "Visit between 5–7am to see the fishing boats return. The sunset view from the harbor wall is one of Tipaza's finest.",
      "Visitez entre 5h et 7h pour voir les bateaux de pêche revenir. La vue du coucher de soleil depuis le mur du port est l'une des plus belles de Tipaza.",
      "زر بين 5–7 صباحاً لمشاهدة القوارب عائدة. منظر غروب الشمس من جدار الميناء من أجمل مناظر تيبازة.",
    ),
  },
  {
    id: "cherchell",
    Icon: Building2,
    color: "from-stone-500 to-amber-700",
    bg: "bg-stone-50 dark:bg-stone-950/30",
    border: "border-stone-200 dark:border-stone-800",
    iconBg: "bg-stone-600",
    category: "history",
    badge: "🏛️ Ancient Capital of Mauretania",
    image: "https://images.unsplash.com/photo-1554931670-4ebfabf6e7a9?w=900&q=85",
    hours: "09:00 – 17:00",
    name: L("Cherchell — Ancient City", "Cherchell — Cité Antique", "شرشال — المدينة القديمة"),
    desc: L(
      "Founded as Iol by Phoenician traders, Cherchell became the magnificent capital of King Juba II — the philosopher king who married Cleopatra Selene. Under Roman rule, it blossomed into one of North Africa's great cities. Today its remarkable museums hold world-class collections of Roman mosaics, sculptures, and inscriptions, while ancient columns still stand in the streets.",
      "Fondée comme Iol par les marchands phéniciens, Cherchell devint la capitale du roi Juba II — le roi philosophe qui épousa Cléopâtre Séléné. Sous la domination romaine, elle s'épanouit en une grande ville d'Afrique du Nord.",
      "تأسست كـ'ايول' على يد التجار الفينيقيين، وأصبحت شرشال عاصمة الملك يوبا الثاني — الملك الفيلسوف الذي تزوج من كليوباترا سيليني. ازدهرت لتصبح مدينة عظيمة في شمال أفريقيا.",
    ),
    tip: L(
      "The Cherchell Museum has one of Algeria's finest Roman mosaic collections — don't miss the marine mosaic and the theater masks.",
      "Le Musée de Cherchell possède l'une des plus belles collections de mosaïques romaines d'Algérie — ne manquez pas la mosaïque marine et les masques de théâtre.",
      "متحف شرشال يحتضن إحدى أجمل مجموعات الفسيفساء الرومانية في الجزائر — لا تفوّت الفسيفساء البحرية وأقنعة المسرح.",
    ),
  },
];

/* ─── CATEGORY FILTERS ─── */
const CATEGORIES = [
  { id: "all", labelEn: "All", labelFr: "Tout", labelAr: "الكل" },
  { id: "history", labelEn: "History", labelFr: "Histoire", labelAr: "التاريخ" },
  { id: "beach", labelEn: "Beaches", labelFr: "Plages", labelAr: "الشواطئ" },
  { id: "nature", labelEn: "Nature", labelFr: "Nature", labelAr: "الطبيعة" },
  { id: "culture", labelEn: "Culture", labelFr: "Culture", labelAr: "الثقافة" },
];

/* ─── ACTIVITIES ─── */
const ACTIVITIES = [
  { icon: Footprints, emoji: "🥾", color: "bg-emerald-500", nameEn: "Hiking", nameFr: "Randonnée", nameAr: "المشي لمسافات طويلة", descEn: "Mont Chenoua summit trails", image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=500&q=80" },
  { icon: Tent, emoji: "⛺", color: "bg-teal-500", nameEn: "Camping", nameFr: "Camping", nameAr: "التخييم", descEn: "Overnight under cedar forest stars", image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=500&q=80" },
  { icon: Waves, emoji: "🤿", color: "bg-cyan-500", nameEn: "Snorkeling & Diving", nameFr: "Plongée", nameAr: "الغطس", descEn: "Crystal Mediterranean waters", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=500&q=80" },
  { icon: Ship, emoji: "⛵", color: "bg-blue-500", nameEn: "Boat Tours", nameFr: "Tours en bateau", nameAr: "جولات بالقارب", descEn: "Coastal tours from the marina", image: "https://images.unsplash.com/photo-1563213126-a4273aed2016?w=500&q=80" },
  { icon: Camera, emoji: "📸", color: "bg-pink-500", nameEn: "Photography", nameFr: "Photographie", nameAr: "التصوير", descEn: "Ruins at sunrise, beaches at dusk", image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&q=80" },
  { icon: Landmark, emoji: "🏛️", color: "bg-amber-500", nameEn: "Historical Tours", nameFr: "Visites historiques", nameAr: "الجولات التاريخية", descEn: "Expert guided ruins tours", image: "https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=500&q=80" },
  { icon: Sun, emoji: "🌅", color: "bg-orange-500", nameEn: "Sunset Watching", nameFr: "Coucher de soleil", nameAr: "مشاهدة الغروب", descEn: "Cinematic sunsets at the port", image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=500&q=80" },
  { icon: Fish, emoji: "🐟", color: "bg-indigo-500", nameEn: "Fishing Trips", nameFr: "Pêche", nameAr: "رحلات الصيد", descEn: "Traditional fishing with locals", image: "https://images.unsplash.com/photo-1583425423686-bd6e08e42aaf?w=500&q=80" },
  { icon: Users, emoji: "👨‍👩‍👧", color: "bg-rose-500", nameEn: "Family Beach Days", nameFr: "Plage en famille", nameAr: "يوم عائلي على الشاطئ", descEn: "Shallow calm beaches for families", image: "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=500&q=80" },
  { icon: Binoculars, emoji: "🔭", color: "bg-purple-500", nameEn: "Star Gazing", nameFr: "Observation des étoiles", nameAr: "رصد النجوم", descEn: "Exceptional dark skies on Chenoua", image: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=500&q=80" },
];

/* ─── PHOTO GALLERY ─── */
const GALLERY = [
  { src: TIPAZA_HERO, caption: "Roman Ruins & Mediterranean Sea", span: "col-span-2 row-span-2" },
  { src: TIPAZA_RUINS, caption: "Ancient Roman Theater" },
  { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80", caption: "Chenoua Beach" },
  { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", caption: "Mont Chenoua — 905m Coastal Peak" },
  { src: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&q=80", caption: "Tipaza Harbor" },
  { src: "https://images.unsplash.com/photo-1533760881669-80db4d7b341a?w=600&q=80", caption: "Plage Bleu Crystal Water" },
  { src: "https://images.unsplash.com/photo-1551583899-d3f6258ec7c9?w=600&q=80", caption: "Sunset over the Mediterranean" },
];

/* ─── QUICK FACTS ─── */
const QUICK_FACTS = [
  { icon: MapPin, labelEn: "Distance", value: "70 km west of Algiers" },
  { icon: Shield, labelEn: "UNESCO", value: "World Heritage Site" },
  { icon: Sun, labelEn: "Best Season", value: "April – October" },
  { icon: Clock, labelEn: "Ideal Stay", value: "1–2 Days" },
  { icon: Users, labelEn: "Type", value: "History + Beach" },
  { icon: Camera, labelEn: "Photo Spots", value: "Ruins at Sunrise" },
];

/* ─── WHY VISIT ─── */
const WHY_REASONS = [
  { icon: "🏛️", titleEn: "UNESCO Roman Ruins", titleFr: "Ruines Romaines UNESCO", titleAr: "آثار رومانية يونسكو", descEn: "Ancient theater, baths & basilicas overlooking the Mediterranean" },
  { icon: "🏖️", titleEn: "Crystal Beaches", titleFr: "Plages de Cristal", titleAr: "شواطئ بلورية", descEn: "Chenoua, Plage Bleu & Mata with turquoise water" },
  { icon: "⛰️", titleEn: "Amazigh Heritage", titleFr: "Patrimoine Amazigh", titleAr: "الموروث الأمازيغي", descEn: "Traditional Berber villages on the slopes of Mont Chenoua" },
  { icon: "🐟", titleEn: "Fresh Seafood", titleFr: "Fruits de Mer Frais", titleAr: "مأكولات بحرية طازجة", descEn: "The freshest langoustines from Tipaza's own fishing harbor" },
  { icon: "🏺", titleEn: "Royal Mausoleum", titleFr: "Mausolée Royal", titleAr: "المقبرة الملكية", descEn: "The 2,100-year-old Tombeau de la Chrétienne — largest pre-Islamic monument in North Africa" },
  { icon: "📏", titleEn: "Close to Algiers", titleFr: "Près d'Alger", titleAr: "قريب من الجزائر", descEn: "Just 70km — an easy day trip or perfect weekend escape" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function TipazaPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [activeId, setActiveId] = useState("mausoleum");
  const [catFilter, setCatFilter] = useState("all");
  const [imgError, setImgError] = useState(false);
  const [saved, setSaved] = useState(false);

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

  const active = DESTINATIONS.find((d) => d.id === activeId) ?? DESTINATIONS[0];
  const filtered = catFilter === "all" ? DESTINATIONS : DESTINATIONS.filter((d) => d.category === catFilter);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ══════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════ */}
      <section className="relative h-[95vh] min-h-[600px] max-h-[950px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={imgError ? "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=1600&q=90" : TIPAZA_HERO}
            alt="Tipaza Roman ruins with Mediterranean sea and Mount Chenoua"
            className="w-full h-full object-cover scale-105 animate-[zoomIn_12s_ease-out_forwards]"
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
        </div>

        {/* Breadcrumb */}
        <div className="relative z-10 pt-6 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/60 text-xs font-semibold">
              <Link href="/" className="hover:text-white transition-colors">DzTour</Link>
              <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              <Link href="/search" className="hover:text-white transition-colors">Destinations</Link>
              <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              <span className="text-white">Tipaza</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSaved(!saved)}
                className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/30 transition-all ${saved ? "bg-rose-500 border-rose-500" : "bg-white/15 hover:bg-white/25"}`}
              >
                <Heart className={`w-4 h-4 ${saved ? "fill-white text-white" : "text-white"}`} />
              </button>
              <button
                onClick={handleShare}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 transition-all"
              >
                <Share2 className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Hero content */}
        <div className="absolute inset-0 flex items-end">
          <div className="w-full px-4 sm:px-8 pb-12 md:pb-20">
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                <div className="flex flex-wrap gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-white text-xs font-black rounded-full shadow-lg">
                    🏛️ UNESCO World Heritage
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    📍 70 km from Algiers
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    🌊 Mediterranean Coast
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full border border-white/30">
                    ⛰️ Amazigh Culture
                  </span>
                </div>

                <h1 className="text-6xl sm:text-8xl lg:text-9xl font-black text-white leading-none mb-3 tracking-tight">
                  Tipaza
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-amber-300 mb-3">
                  {t("tipaza.heroSubtitle")}
                </p>
                <p className="text-sm sm:text-base text-white/75 max-w-2xl leading-relaxed mb-8">
                  {t("tipaza.heroDesc")}
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/search?city=Tipaza"
                    className="inline-flex items-center gap-2 px-7 py-4 bg-amber-500 hover:bg-amber-400 text-white rounded-2xl font-black text-sm transition-all shadow-2xl shadow-amber-500/40 active:scale-95"
                  >
                    <Navigation className="w-4 h-4" /> {t("tipaza.btnExplore")}
                  </Link>
                  <Link
                    href="/map"
                    className="inline-flex items-center gap-2 px-7 py-4 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black text-sm border border-white/30 transition-all active:scale-95"
                  >
                    <MapPin className="w-4 h-4" /> {t("tipaza.btnMap")}
                  </Link>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=36.5941,2.4503"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-7 py-4 bg-blue-600/80 hover:bg-blue-600 backdrop-blur-sm text-white rounded-2xl font-black text-sm transition-all active:scale-95"
                  >
                    <ExternalLink className="w-4 h-4" /> {t("tipaza.btnDirections")}
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        >
          <div className="w-0.5 h-8 bg-white/40 rounded-full animate-pulse" />
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════
          QUICK FACTS BAR
      ══════════════════════════════════════════ */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {QUICK_FACTS.map((fact, i) => (
              <motion.div
                key={fact.labelEn}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="flex flex-col items-center text-center gap-1.5 p-2"
              >
                <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/40 rounded-xl flex items-center justify-center">
                  <fact.icon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">{fact.labelEn}</p>
                <p className="text-[11px] font-black text-gray-900 dark:text-white leading-tight">{fact.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          11 DESTINATIONS — INTERACTIVE EXPLORER
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-3">
              {t("tipaza.mustSee")}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
              {t("tipaza.mustSee")}
            </h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-sm">
              {t("tipaza.mustSeeSub")}
            </p>
          </motion.div>

          {/* Category filter pills */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setCatFilter(cat.id); setActiveId(catFilter === cat.id ? activeId : (cat.id === "all" ? "mausoleum" : (DESTINATIONS.find(d => d.category === cat.id)?.id ?? "mausoleum"))); }}
                className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                  catFilter === cat.id
                    ? "bg-amber-500 text-white shadow-lg shadow-amber-500/30"
                    : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-amber-300"
                }`}
              >
                {lang === "fr" ? cat.labelFr : lang === "ar" ? cat.labelAr : cat.labelEn}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-[320px_1fr] gap-6">
            {/* Destination list */}
            <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 lg:max-h-[520px] lg:overflow-y-auto no-scrollbar">
              <AnimatePresence>
                {filtered.map((dest) => (
                  <motion.button
                    key={dest.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    onClick={() => setActiveId(dest.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-start transition-all shrink-0 w-[220px] lg:w-auto border ${
                      activeId === dest.id
                        ? `bg-gradient-to-r ${dest.color} text-white shadow-lg border-transparent`
                        : `bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-amber-300 dark:hover:border-amber-700 ${dest.border}`
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${activeId === dest.id ? "bg-white/25" : dest.iconBg}`}>
                      <dest.Icon className="w-4.5 h-4.5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-black leading-tight line-clamp-1">
                        {pick(dest.name, lang)}
                      </p>
                      <p className={`text-[10px] mt-0.5 font-semibold ${activeId === dest.id ? "text-white/70" : "text-gray-400"}`}>
                        {dest.badge}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>

            {/* Active destination detail */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800"
              >
                <div className="relative h-72 sm:h-80 overflow-hidden">
                  <img
                    src={active.image}
                    alt={pick(active.name, lang)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=900&q=80"; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute top-4 start-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-black text-white bg-gradient-to-r ${active.color}`}>
                      {active.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-4 start-4 end-4">
                    <h3 className="text-2xl sm:text-3xl font-black text-white">{pick(active.name, lang)}</h3>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-5 text-sm sm:text-base">{pick(active.desc, lang)}</p>

                  <div className={`flex items-start gap-3 p-4 rounded-2xl ${active.bg} ${active.border} border mb-5`}>
                    <Sunset className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-black text-gray-700 dark:text-gray-300 mb-0.5">{t("tipaza.tip")}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{pick(active.tip, lang)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span className="font-semibold text-xs">{active.hours}</span>
                    </div>
                    {active.category === "history" || active.category === "culture" ? (
                      <a
                        href={`https://www.google.com/maps/search/${encodeURIComponent(pick(active.name, "en") + " Tipaza Algeria")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ms-auto inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <MapPin className="w-3 h-3" /> Google Maps
                      </a>
                    ) : null}
                    <Link
                      href="/search?city=Tipaza"
                      className={`${active.category === "history" || active.category === "culture" ? "" : "ms-auto"} inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r ${active.color} hover:opacity-90 transition-opacity`}
                    >
                      {t("tipaza.bookVisit")} <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          BEACHES GRID
      ══════════════════════════════════════════ */}
      <section className="py-14 px-4 sm:px-6 bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 dark:from-cyan-950/20 dark:via-blue-950/20 dark:to-indigo-950/20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest bg-cyan-50 dark:bg-cyan-950/60 px-4 py-1.5 rounded-full mb-3">
              🌊 Côte Méditerranéenne
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">{t("tipaza.beaches")}</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm max-w-xl mx-auto">{t("tipaza.beachesSub")}</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DESTINATIONS.filter((d) => d.category === "beach").map((beach, i) => (
              <motion.div
                key={beach.id}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                onClick={() => { setActiveId(beach.id); setCatFilter("beach"); document.querySelector("#destinations")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                className="relative overflow-hidden rounded-3xl aspect-[3/4] cursor-pointer group shadow-lg"
              >
                <img
                  src={beach.image}
                  alt={pick(beach.name, lang)}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 p-4 flex flex-col justify-end">
                  <p className="text-xs font-bold text-cyan-300 mb-1">{beach.badge}</p>
                  <h3 className="text-lg font-black text-white leading-tight mb-1">{pick(beach.name, lang)}</h3>
                  <p className="text-white/70 text-xs line-clamp-2">{pick(beach.desc, lang).slice(0, 80)}…</p>
                  <div className="mt-3 flex items-center gap-1 text-xs text-amber-400 font-black">
                    <span>Explore</span>
                    <ChevronRight className="w-3 h-3 rtl:rotate-180" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ACTIVITIES
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest bg-purple-50 dark:bg-purple-950/40 px-4 py-1.5 rounded-full mb-3">
              {t("tipaza.activities")}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">{t("tipaza.activities")}</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm max-w-xl mx-auto">{t("tipaza.activitiesSub")}</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {ACTIVITIES.map((act, i) => (
              <motion.div
                key={act.nameEn}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="relative overflow-hidden rounded-2xl aspect-square group cursor-pointer shadow-md"
              >
                <img
                  src={act.image}
                  alt={act.nameEn}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1551632811-561732d1e306?w=500&q=80"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-0 p-3 flex flex-col justify-end">
                  <span className="text-2xl mb-1">{act.emoji}</span>
                  <p className="text-white font-black text-sm leading-tight">
                    {lang === "fr" ? act.nameFr : lang === "ar" ? act.nameAr : act.nameEn}
                  </p>
                  <p className="text-white/60 text-[10px] mt-0.5">{act.descEn}</p>
                </div>
                <div className={`absolute top-3 start-3 w-7 h-7 rounded-lg ${act.color} flex items-center justify-center`}>
                  <act.icon className="w-3.5 h-3.5 text-white" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PHOTO GALLERY
      ══════════════════════════════════════════ */}
      <section className="py-14 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-8"
          >
            <div>
              <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-1">📸 Gallery</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{t("tipaza.gallery")}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t("tipaza.gallerySub")}</p>
            </div>
          </motion.div>

          <div className="grid grid-cols-3 grid-rows-2 gap-3 h-[450px] sm:h-[520px]">
            {GALLERY.map((photo, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className={`relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 group ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-0 start-0 end-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-white text-xs font-bold">{photo.caption}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          MONT CHENOUA FEATURE
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6 bg-gradient-to-br from-emerald-950 via-teal-950 to-gray-950 relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80"
            alt="Mont Chenoua"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/70 to-transparent" />
        </div>
        <div className="relative max-w-6xl mx-auto">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-black text-emerald-400 uppercase tracking-widest mb-4">
              ⛰️ Nature & Adventure
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-4 leading-tight">
              {t("tipaza.chenouaTitle")}
            </h2>
            <p className="text-emerald-300/80 text-sm sm:text-base mb-2">{t("tipaza.chenouaSub")}</p>
            <p className="text-white/70 text-sm sm:text-base leading-relaxed mb-8">{t("tipaza.chenouaDesc")}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {[
                { emoji: "🥾", label: "Hiking", value: "2h summit" },
                { emoji: "⛺", label: "Camping", value: "Cedar forest" },
                { emoji: "❄️", label: "Snow in Winter", value: "905m peak" },
                { emoji: "🔭", label: "Stargazing", value: "Dark skies" },
              ].map((stat) => (
                <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/15">
                  <p className="text-2xl mb-1">{stat.emoji}</p>
                  <p className="text-white font-black text-xs">{stat.label}</p>
                  <p className="text-emerald-300/80 text-[10px]">{stat.value}</p>
                </div>
              ))}
            </div>

            <Link
              href="/search?city=Tipaza&type=guide"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-sm transition-all shadow-xl shadow-emerald-500/30"
            >
              <Compass className="w-4 h-4" /> Find a Mountain Guide
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PORT OF TIPAZA FEATURE
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest bg-blue-50 dark:bg-blue-950/40 px-4 py-1.5 rounded-full mb-4">
                ⚓ {t("tipaza.portTitle")}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-2">{t("tipaza.portTitle")}</h2>
              <p className="text-blue-600 dark:text-blue-400 font-semibold text-sm mb-4">{t("tipaza.portSub")}</p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{t("tipaza.portDesc")}</p>

              <div className="space-y-3">
                {[
                  { emoji: "🚤", label: "Boat Tours", desc: "Coastal excursions from the marina" },
                  { emoji: "🦞", label: "Fresh Langoustines", desc: "Served daily at harborside restaurants" },
                  { emoji: "🌅", label: "Sunset Views", desc: "Best sunset vantage point in Tipaza" },
                  { emoji: "🎣", label: "Fishing Experience", desc: "Join local fishermen at dawn" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-100 dark:border-blue-900">
                    <span className="text-xl">{item.emoji}</span>
                    <div>
                      <p className="font-black text-sm text-gray-900 dark:text-white">{item.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden aspect-square shadow-2xl"
            >
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=85"
                alt="Port of Tipaza"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 start-4 end-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
                  <Anchor className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-900 dark:text-white">Port de Tipaza</p>
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {[...Array(5)].map((_, j) => <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
                    <span className="text-[10px] text-gray-500 ms-1">Open all year</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CHERCHELL FEATURE
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6 bg-stone-50 dark:bg-stone-950/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl order-last lg:order-first"
            >
              <img
                src="https://images.unsplash.com/photo-1554931670-4ebfabf6e7a9?w=800&q=85"
                alt="Cherchell ancient city"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-4 start-4">
                <span className="px-3 py-1 bg-amber-500 rounded-full text-xs font-black text-white">
                  🏛️ Ancient Capital of Mauretania
                </span>
              </div>
              <div className="absolute bottom-4 start-4 end-4">
                <h3 className="text-xl font-black text-white">Cherchell</h3>
                <p className="text-white/70 text-xs">25 km west of Tipaza</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-4">
                🏛️ Day Trip from Tipaza
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-2">{t("tipaza.cherchellTitle")}</h2>
              <p className="text-amber-600 dark:text-amber-400 font-semibold text-sm mb-4">{t("tipaza.cherchellSub")}</p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{t("tipaza.cherchellDesc")}</p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { emoji: "🏛️", label: "Roman Mosaics", desc: "World-class museum collection" },
                  { emoji: "👑", label: "King Juba II", desc: "Capital of ancient Mauretania" },
                  { emoji: "🗿", label: "Ancient Statues", desc: "Marble sculptures from the 1st century" },
                  { emoji: "🐚", label: "Phoenician Origins", desc: "Founded as Iol by traders" },
                ].map((item) => (
                  <div key={item.label} className="bg-white dark:bg-gray-900 rounded-2xl p-3 border border-gray-100 dark:border-gray-800">
                    <span className="text-xl">{item.emoji}</span>
                    <p className="font-black text-xs text-gray-900 dark:text-white mt-1">{item.label}</p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">{item.desc}</p>
                  </div>
                ))}
              </div>

              <a
                href="https://www.google.com/maps/search/Cherchell+Algeria"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-2xl font-black text-sm transition-all"
              >
                <MapPin className="w-4 h-4" /> Get Directions to Cherchell
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          DB LISTINGS — HOTELS / RESTAURANTS / GUIDES
      ══════════════════════════════════════════ */}
      {(hotels.length > 0 || restaurants.length > 0 || guides.length > 0) && (
        <section className="py-16 px-4 sm:px-6 bg-white dark:bg-gray-900">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <span className="inline-block text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-3">
                {t("tipaza.book")}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">{t("tipaza.book")}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">{t("tipaza.bookSub")}</p>
            </motion.div>

            {hotels.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-indigo-500 rounded-xl flex items-center justify-center">
                    <Hotel className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Hotels & Stays</h3>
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

      {/* ══════════════════════════════════════════
          WHY VISIT TIPAZA
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-amber-600 uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 px-4 py-1.5 rounded-full mb-4">
                {t("tipaza.whyVisit")}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5">
                {t("tipaza.whyVisitSub")}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {t("tipaza.whyVisitDesc")}
              </p>
              <div className="space-y-3">
                {WHY_REASONS.map((item) => (
                  <div key={item.titleEn} className="flex items-start gap-3 p-3 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-colors">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div>
                      <p className="font-black text-sm text-gray-900 dark:text-white">
                        {lang === "fr" ? item.titleFr : lang === "ar" ? item.titleAr : item.titleEn}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.descEn}</p>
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
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=800&q=85"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 start-4 end-4">
                  <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900 dark:text-white">Roman Ruins of Tipaza</p>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {[...Array(5)].map((_, j) => <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
                        <span className="text-[10px] text-gray-500 ms-1">UNESCO • 1st century AD</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -end-4 w-20 h-20 bg-amber-500 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white rotate-6">
                <span className="text-2xl">🏛️</span>
                <span className="text-[9px] font-black text-center leading-tight mt-1">UNESCO<br/>Heritage</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PRACTICAL INFORMATION
      ══════════════════════════════════════════ */}
      <section className="py-14 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">ℹ️ Practical Information</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">Everything you need for a perfect Tipaza visit</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: "🚗", title: "Getting There", items: ["70 km from Algiers via N11", "Bus from Tafourah station (60 min)", "Taxi from Algiers (~2,000 DZD)", "Car rental recommended"] },
              { icon: "📅", title: "Best Time to Visit", items: ["April–June: ideal (mild + uncrowded)", "July–August: beach season (hot, busy)", "September–October: golden light", "December–March: ruins photography"] },
              { icon: "💰", title: "Budget Guide", items: ["Ruins entry: 200 DZD", "Museum: 100 DZD", "Beach: Free", "Hotel: from 4,000 DZD/night"] },
              { icon: "📋", title: "Tips & Essentials", items: ["Sunscreen is essential (strong sun)", "Water shoes for pebble beaches", "Cash — few card terminals", "Start ruins at 8am (cooler + quieter)"] },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700"
              >
                <p className="text-2xl mb-2">{card.icon}</p>
                <h3 className="font-black text-sm text-gray-900 dark:text-white mb-3">{card.title}</h3>
                <ul className="space-y-1.5">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                      <span className="text-amber-500 shrink-0 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-20 px-4 sm:px-6">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80"
            alt="Mediterranean beach"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto text-white">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block text-xs font-black text-amber-400 uppercase tracking-widest mb-4">
                {t("tipaza.ctaBadge")}
              </span>
              <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">
                {t("tipaza.ctaTitle")}
              </h2>
              <p className="text-white/75 text-base sm:text-lg mb-8 leading-relaxed">
                {t("tipaza.ctaDesc")}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/search?city=Tipaza" className="inline-flex items-center gap-2 px-7 py-4 bg-amber-500 hover:bg-amber-400 text-white rounded-2xl font-black transition-all shadow-2xl shadow-amber-500/30 active:scale-95">
                  <Navigation className="w-4 h-4" /> {t("tipaza.ctaBtn1")}
                </Link>
                <Link href="/map" className="inline-flex items-center gap-2 px-7 py-4 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white rounded-2xl font-black border border-white/30 transition-all active:scale-95">
                  <MapPin className="w-4 h-4" /> {t("tipaza.ctaBtn2")}
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ─── Mini listing card (reusable) ─── */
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
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45, ease: "easeOut" as const } }),
      }}
    >
      <Link href={`/place/${listing.id}`} className="block group">
        <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="relative h-44 overflow-hidden bg-gray-100 dark:bg-gray-700">
            <img src={imgSrc} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className={`absolute top-3 start-3 px-2.5 py-0.5 rounded-full text-[10px] font-black text-white ${TYPE_COLORS[listing.type] ?? "bg-amber-500"}`}>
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
