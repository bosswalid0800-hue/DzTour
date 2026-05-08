export type Category = "attraction" | "restaurant" | "hotel" | "transport";

export interface Place {
  id: string;
  category: Category;
  city: string;
  coordinates: { lat: number; lng: number };
  rating: number;
  reviewCount: number;
  openingHours: string;
  tags: string[];
  image: string;
  name: { en: string; fr: string; ar: string };
  description: { en: string; fr: string; ar: string };
  address: { en: string; fr: string; ar: string };
}

export const places: Place[] = [
  {
    id: "1",
    category: "attraction",
    city: "Algiers",
    coordinates: { lat: 36.7832, lng: 3.0579 },
    rating: 4.8,
    reviewCount: 1243,
    openingHours: "08:00 - 18:00",
    tags: ["UNESCO", "History", "Culture"],
    image: "/dztour/images/casbah.png",
    name: { en: "Casbah of Algiers", fr: "Casbah d'Alger", ar: "قصبة الجزائر" },
    description: {
      en: "A UNESCO World Heritage Site, the Casbah is a unique medina perched on a hill overlooking the Bay of Algiers. Its winding alleys, Ottoman palaces, and traditional houses tell centuries of history.",
      fr: "Site du patrimoine mondial de l'UNESCO, la Casbah est une médina unique perchée sur une colline surplombant la Baie d'Alger. Ses ruelles sinueuses, ses palais ottomans et ses maisons traditionnelles racontent des siècles d'histoire.",
      ar: "موقع تراث عالمي لليونسكو، القصبة هي مدينة فريدة تجلس على تل يطل على خليج الجزائر. أزقتها المتعرجة وقصورها العثمانية ومنازلها التقليدية تحكي قروناً من التاريخ.",
    },
    address: { en: "Casbah district, Algiers", fr: "Quartier de la Casbah, Alger", ar: "حي القصبة، الجزائر العاصمة" },
  },
  {
    id: "2",
    category: "attraction",
    city: "Batna",
    coordinates: { lat: 35.4837, lng: 6.1675 },
    rating: 4.9,
    reviewCount: 892,
    openingHours: "08:00 - 17:00",
    tags: ["UNESCO", "Roman", "History"],
    image: "/dztour/images/timgad.png",
    name: { en: "Timgad Roman Ruins", fr: "Ruines Romaines de Timgad", ar: "أطلال تيمقاد الرومانية" },
    description: {
      en: "Founded by Emperor Trajan in 100 AD, Timgad is one of the finest examples of Roman town planning in the world. Its perfectly preserved grid layout, triumphal arch, and theater captivate every visitor.",
      fr: "Fondée par l'Empereur Trajan en 100 après J.-C., Timgad est l'un des meilleurs exemples d'urbanisme romain au monde. Son plan en grille parfaitement conservé, son arc de triomphe et son théâtre captivent chaque visiteur.",
      ar: "أسسها الإمبراطور تراجان عام 100 م، تيمقاد هي واحدة من أفضل نماذج التخطيط العمراني الروماني في العالم. تخطيطها الشبكي المحفوظ تمامًا وقوسها الانتصاري ومسرحها يأسر كل زائر.",
    },
    address: { en: "Timgad, Batna Province", fr: "Timgad, Wilaya de Batna", ar: "تيمقاد، ولاية باتنة" },
  },
  {
    id: "3",
    category: "attraction",
    city: "Tamanrasset",
    coordinates: { lat: 22.785, lng: 5.5228 },
    rating: 4.9,
    reviewCount: 764,
    openingHours: "All day",
    tags: ["UNESCO", "Desert", "Nature", "Adventure"],
    image: "/dztour/images/tassili.png",
    name: { en: "Tassili n'Ajjer", fr: "Tassili n'Ajjer", ar: "طاسيلي ناجر" },
    description: {
      en: "A vast plateau in the Sahara, Tassili n'Ajjer is famous for its prehistoric cave art and dramatic sandstone formations. Over 15,000 rock engravings document the lives of ancient Saharan peoples.",
      fr: "Vaste plateau au Sahara, le Tassili n'Ajjer est célèbre pour son art rupestre préhistorique et ses spectaculaires formations de grès. Plus de 15 000 gravures rupestres documentent la vie des peuples sahariens anciens.",
      ar: "هضبة شاسعة في الصحراء، تشتهر طاسيلي ناجر بفنها الصخري التاريخي وتشكيلاتها الرملية الدرامية. أكثر من 15000 نقش صخري توثق حياة شعوب الصحراء القديمة.",
    },
    address: { en: "Tassili n'Ajjer National Park, Tamanrasset", fr: "Parc National du Tassili n'Ajjer, Tamanrasset", ar: "الحديقة الوطنية طاسيلي ناجر، تمنراست" },
  },
  {
    id: "4",
    category: "attraction",
    city: "Jijel",
    coordinates: { lat: 36.7395, lng: 5.7424 },
    rating: 4.7,
    reviewCount: 543,
    openingHours: "All day",
    tags: ["Nature", "Beach", "Caves"],
    image: "/dztour/images/bejaia.png",
    name: { en: "Les Grottes Merveilleuses", fr: "Les Grottes Merveilleuses", ar: "الكهوف الرائعة" },
    description: {
      en: "The Marvellous Caves of Jijel are a spectacular natural wonder, featuring stunning stalactite and stalagmite formations carved over millions of years. Located near a pristine Mediterranean coastline.",
      fr: "Les Grottes Merveilleuses de Jijel sont une merveille naturelle spectaculaire, avec de superbes formations de stalactites et stalagmites sculptées sur des millions d'années, situées près d'une côte méditerranéenne préservée.",
      ar: "كهوف جيجل الرائعة هي عجيبة طبيعية مذهلة، تضم تشكيلات صواعد وهوابط مذهلة نُحتت على مدى ملايين السنين. تقع بالقرب من ساحل البحر الأبيض المتوسط البكر.",
    },
    address: { en: "Jijel, Jijel Province", fr: "Jijel, Wilaya de Jijel", ar: "جيجل، ولاية جيجل" },
  },
  {
    id: "5",
    category: "attraction",
    city: "Constantine",
    coordinates: { lat: 36.365, lng: 6.6147 },
    rating: 4.8,
    reviewCount: 987,
    openingHours: "All day",
    tags: ["Architecture", "Bridges", "Culture"],
    image: "/dztour/images/constantine.png",
    name: { en: "Constantine Suspended Bridges", fr: "Ponts Suspendus de Constantine", ar: "جسور قسنطينة المعلقة" },
    description: {
      en: "Constantine, the City of Bridges, is perched dramatically over a deep gorge carved by the Rhumel River. Its seven suspension bridges are engineering marvels, and the views over the canyon are breathtaking.",
      fr: "Constantine, la Ville des Ponts, est perchée de façon spectaculaire au-dessus d'une gorge profonde creusée par la rivière Rhumel. Ses sept ponts suspendus sont des merveilles d'ingénierie, et les vues sur le canyon sont à couper le souffle.",
      ar: "قسنطينة، مدينة الجسور، تجلس بشكل درامي فوق خانق عميق نحته وادي الرمال. جسورها المعلقة السبعة هي معجزات هندسية، والمناظر فوق الوادي تخطف الأنفاس.",
    },
    address: { en: "Constantine city center", fr: "Centre-ville de Constantine", ar: "وسط مدينة قسنطينة" },
  },
  {
    id: "6",
    category: "attraction",
    city: "Tipaza",
    coordinates: { lat: 36.5941, lng: 2.4503 },
    rating: 4.7,
    reviewCount: 621,
    openingHours: "08:00 - 17:00",
    tags: ["UNESCO", "Roman", "History", "Beach"],
    image: "/dztour/images/timgad.png",
    name: { en: "Tipaza Roman Ruins", fr: "Ruines Romaines de Tipaza", ar: "أطلال تيبازة الرومانية" },
    description: {
      en: "Tipaza is a remarkable set of Punic and Roman ruins nestled between the Mediterranean Sea and the Chenoua Mountains. The site features a basilica, amphitheater, and necropolis against a stunning coastal backdrop.",
      fr: "Tipaza est un remarquable ensemble de ruines puniques et romaines nichées entre la mer Méditerranée et les montagnes du Chenoua. Le site comprend une basilique, un amphithéâtre et une nécropole sur un magnifique fond côtier.",
      ar: "تيبازة هي مجموعة رائعة من الآثار البونيقية والرومانية متداخلة بين البحر الأبيض المتوسط وجبال الشنوة. يضم الموقع بازيليكا ومدرجاً وجبانة أمام خلفية ساحلية مذهلة.",
    },
    address: { en: "Tipaza, Tipaza Province", fr: "Tipaza, Wilaya de Tipaza", ar: "تيبازة، ولاية تيبازة" },
  },
  {
    id: "7",
    category: "attraction",
    city: "Ghardaia",
    coordinates: { lat: 32.4908, lng: 3.6744 },
    rating: 4.8,
    reviewCount: 432,
    openingHours: "08:00 - 19:00",
    tags: ["UNESCO", "Architecture", "Culture", "Desert"],
    image: "/dztour/images/ghardaia.png",
    name: { en: "M'Zab Valley", fr: "Vallée du M'Zab", ar: "وادي مزاب" },
    description: {
      en: "The M'Zab Valley is a UNESCO World Heritage Site, home to five ancient ksour (fortified cities) built by the Mozabites in the 10th century. The distinctive architecture is perfectly adapted to the harsh desert environment.",
      fr: "La Vallée du M'Zab est un site du patrimoine mondial de l'UNESCO, abritant cinq ksour anciens (villes fortifiées) construits par les Mozabites au Xe siècle. L'architecture distinctive est parfaitement adaptée à l'environnement désertique hostile.",
      ar: "وادي مزاب موقع تراث عالمي لليونسكو، يضم خمس قصور قديمة (مدن محصنة) بنيت من قبل المزابيين في القرن العاشر. العمارة المميزة تتكيف تمامًا مع بيئة الصحراء القاسية.",
    },
    address: { en: "Ghardaia, Ghardaia Province", fr: "Ghardaïa, Wilaya de Ghardaïa", ar: "غرداية، ولاية غرداية" },
  },
  {
    id: "8",
    category: "attraction",
    city: "Tlemcen",
    coordinates: { lat: 34.8828, lng: -1.3167 },
    rating: 4.6,
    reviewCount: 389,
    openingHours: "08:00 - 18:00",
    tags: ["History", "Culture", "Architecture", "Mosque"],
    image: "/dztour/images/tlemcen.png",
    name: { en: "Great Mosque of Tlemcen", fr: "Grande Mosquée de Tlemcen", ar: "جامع منصورة تلمسان" },
    description: {
      en: "Tlemcen, the Pearl of the Maghreb, is home to magnificent Andalusian-influenced architecture. The Great Mosque, built in the 11th century, features an exquisite minaret and ornate tilework that reflects the city's golden age.",
      fr: "Tlemcen, la Perle du Maghreb, abrite une magnifique architecture d'influence andalouse. La Grande Mosquée, construite au XIe siècle, présente un exquis minaret et des carrelages ornés qui reflètent l'âge d'or de la ville.",
      ar: "تلمسان، لؤلؤة المغرب، تضم عمارة رائعة متأثرة بالأندلس. الجامع الكبير، المبني في القرن الحادي عشر، يتميز بمئذنة رائعة وزخارف بالبلاط تعكس العصر الذهبي للمدينة.",
    },
    address: { en: "City Center, Tlemcen", fr: "Centre-ville, Tlemcen", ar: "وسط المدينة، تلمسان" },
  },
  {
    id: "9",
    category: "restaurant",
    city: "Algiers",
    coordinates: { lat: 36.7369, lng: 3.0866 },
    rating: 4.7,
    reviewCount: 876,
    openingHours: "12:00 - 23:00",
    tags: ["Traditional", "Couscous", "Family"],
    image: "/dztour/images/restaurant1.png",
    name: { en: "Le Bey Restaurant", fr: "Restaurant Le Bey", ar: "مطعم البيك" },
    description: {
      en: "One of Algiers' most beloved traditional restaurants, Le Bey serves authentic Algerian cuisine in an elegant setting. Their signature dish is the legendary couscous with seven vegetables, prepared with generations-old recipes.",
      fr: "L'un des restaurants traditionnels les plus appréciés d'Alger, Le Bey sert une cuisine algérienne authentique dans un cadre élégant. Leur plat signature est le légendaire couscous aux sept légumes, préparé avec des recettes vieilles de plusieurs générations.",
      ar: "واحد من أكثر المطاعم التقليدية المحبوبة في الجزائر، يقدم مطعم البيك المطبخ الجزائري الأصيل في إطار أنيق. طبقهم المميز هو الكسكس الأسطوري بسبعة خضروات، المحضر بوصفات توارثتها الأجيال.",
    },
    address: { en: "12 Rue Didouche Mourad, Algiers", fr: "12 Rue Didouche Mourad, Alger", ar: "12 شارع ديدوش مراد، الجزائر العاصمة" },
  },
  {
    id: "10",
    category: "restaurant",
    city: "Oran",
    coordinates: { lat: 35.6988, lng: -0.6346 },
    rating: 4.5,
    reviewCount: 543,
    openingHours: "11:00 - 22:00",
    tags: ["Seafood", "Mediterranean", "Fresh"],
    image: "/dztour/images/restaurant2.png",
    name: { en: "La Corniche Seafood", fr: "Fruits de Mer La Corniche", ar: "مطعم الكورنيش للمأكولات البحرية" },
    description: {
      en: "Perched on the cliff above the Mediterranean, La Corniche offers the freshest seafood caught daily by local fishermen. The panoramic views of the sea combined with grilled prawns and sea bass make it an unforgettable experience.",
      fr: "Perché sur la falaise surplombant la Méditerranée, La Corniche propose les fruits de mer les plus frais pêchés quotidiennement par les pêcheurs locaux. Les vues panoramiques sur la mer combinées aux crevettes grillées et au loup de mer en font une expérience inoubliable.",
      ar: "يجلس مطعم الكورنيش على قمة الجرف فوق البحر الأبيض المتوسط، ويقدم أطازج الأسماك التي يصطادها الصيادون المحليون يومياً. المناظر البانورامية للبحر مع الروبيان المشوي والقاروص تجعلها تجربة لا تُنسى.",
    },
    address: { en: "Corniche Road, Oran", fr: "Route de la Corniche, Oran", ar: "طريق الكورنيش، وهران" },
  },
  {
    id: "11",
    category: "restaurant",
    city: "Constantine",
    coordinates: { lat: 36.3634, lng: 6.6147 },
    rating: 4.6,
    reviewCount: 312,
    openingHours: "10:00 - 22:00",
    tags: ["Traditional", "Pastry", "Tea"],
    image: "/dztour/images/restaurant1.png",
    name: { en: "Café El Kantara", fr: "Café El Kantara", ar: "مقهى القنطرة" },
    description: {
      en: "Named after Constantine's most famous bridge, this traditional café is a local institution. Enjoy baklava and qalb ellouz pastries with authentic Algerian mint tea while taking in spectacular views of the Rhumel gorge.",
      fr: "Nommé d'après le pont le plus célèbre de Constantine, ce café traditionnel est une institution locale. Dégustez du baklava et des pâtisseries qalb ellouz avec un authentique thé à la menthe algérien tout en profitant des vues spectaculaires sur les gorges du Rhumel.",
      ar: "مسمى باسم أشهر جسور قسنطينة، هذا المقهى التقليدي مؤسسة محلية. استمتع بالبقلاوة وحلوى قلب اللوز مع الشاي الجزائري الأصيل بالنعناع مع الاستمتاع بالمناظر الرائعة لوادي الرمال.",
    },
    address: { en: "Near El Kantara Bridge, Constantine", fr: "Près du Pont El Kantara, Constantine", ar: "بالقرب من جسر القنطرة، قسنطينة" },
  },
  {
    id: "12",
    category: "restaurant",
    city: "Tlemcen",
    coordinates: { lat: 34.8902, lng: -1.3153 },
    rating: 4.4,
    reviewCount: 287,
    openingHours: "12:00 - 22:00",
    tags: ["Andalusian", "Traditional", "Garden"],
    image: "/dztour/images/restaurant2.png",
    name: { en: "Dar Zitoune", fr: "Dar Zitoune", ar: "دار الزيتون" },
    description: {
      en: "Set in a beautifully restored Andalusian courtyard house, Dar Zitoune specializes in the refined cuisine of Tlemcen — a blend of Moorish, Berber, and Mediterranean influences. Their lamb with prunes and almonds is legendary.",
      fr: "Installé dans une belle maison andalouse à patio restaurée, Dar Zitoune se spécialise dans la cuisine raffinée de Tlemcen — un mélange d'influences mauresques, berbères et méditerranéennes. Leur agneau aux prunes et aux amandes est légendaire.",
      ar: "يقع في دار أندلسية مستعادة بجمال، يتخصص دار الزيتون في مطبخ تلمسان الرفيع — مزيج من التأثيرات المورية والبربرية والمتوسطية. لحم الضأن بالبرقوق واللوز لديهم أسطوري.",
    },
    address: { en: "Mechouar Square, Tlemcen", fr: "Place du Méchouar, Tlemcen", ar: "ساحة المشور، تلمسان" },
  },
  {
    id: "13",
    category: "hotel",
    city: "Algiers",
    coordinates: { lat: 36.7538, lng: 3.0472 },
    rating: 4.7,
    reviewCount: 1456,
    openingHours: "24/7",
    tags: ["Luxury", "Sea View", "Spa", "Pool"],
    image: "/dztour/images/hotel1.png",
    name: { en: "El Aurassi Hotel", fr: "Hôtel El Aurassi", ar: "فندق الأوراسي" },
    description: {
      en: "Perched on the heights of Algiers with commanding views over the Bay, El Aurassi is the city's most iconic luxury hotel. Featuring world-class facilities, multiple restaurants, a spa, and the largest swimming pool in Algiers.",
      fr: "Perché sur les hauteurs d'Alger avec une vue imprenable sur la Baie, El Aurassi est l'hôtel de luxe le plus emblématique de la ville. Doté d'installations de classe mondiale, de plusieurs restaurants, d'un spa et de la plus grande piscine d'Alger.",
      ar: "يجلس فوق مرتفعات الجزائر بإطلالة هائلة على الخليج، الأوراسي هو أشهر فندق فخم في المدينة. يتميز بمرافق عالمية المستوى، ومطاعم متعددة، وسبا، وأكبر حمام سباحة في الجزائر.",
    },
    address: { en: "2 Boulevard Frantz Fanon, Algiers", fr: "2 Boulevard Frantz Fanon, Alger", ar: "2 شارع فرانز فانون، الجزائر العاصمة" },
  },
  {
    id: "14",
    category: "hotel",
    city: "Oran",
    coordinates: { lat: 35.6976, lng: -0.6337 },
    rating: 4.5,
    reviewCount: 823,
    openingHours: "24/7",
    tags: ["Beach", "Modern", "Pool"],
    image: "/dztour/images/hotel2.png",
    name: { en: "Sheraton Oran Hotel", fr: "Sheraton Oran Hôtel", ar: "فندق شيراتون وهران" },
    description: {
      en: "A modern beachfront hotel in Oran combining international luxury with Algerian hospitality. Enjoy direct beach access, multiple pools, fine dining, and a prime location for exploring the vibrant city of Oran.",
      fr: "Un hôtel de plage moderne à Oran combinant le luxe international avec l'hospitalité algérienne. Profitez d'un accès direct à la plage, de plusieurs piscines, d'une gastronomie raffinée et d'un emplacement idéal pour explorer la ville animée d'Oran.",
      ar: "فندق حديث على شاطئ البحر في وهران يجمع بين الفخامة الدولية والضيافة الجزائرية. استمتع بالوصول المباشر إلى الشاطئ وحمامات السباحة المتعددة والمطاعم الراقية وموقع متميز لاستكشاف مدينة وهران النابضة بالحياة.",
    },
    address: { en: "Ain El Turck Road, Oran", fr: "Route d'Ain El Turck, Oran", ar: "طريق عين الترك، وهران" },
  },
  {
    id: "15",
    category: "hotel",
    city: "Constantine",
    coordinates: { lat: 36.3647, lng: 6.6138 },
    rating: 4.4,
    reviewCount: 412,
    openingHours: "24/7",
    tags: ["Gorge View", "Boutique", "Comfortable"],
    image: "/dztour/images/hotel1.png",
    name: { en: "Panoramic Hotel Constantine", fr: "Hôtel Panoramique de Constantine", ar: "فندق بانورامك قسنطينة" },
    description: {
      en: "This boutique hotel offers unparalleled views of the famous Rhumel gorge and suspension bridges. Each room is thoughtfully designed to maximize the dramatic natural scenery. Wake up to the sound of the gorge below.",
      fr: "Cet hôtel boutique offre des vues incomparables sur les célèbres gorges du Rhumel et les ponts suspendus. Chaque chambre est conçue avec soin pour maximiser les paysages naturels dramatiques. Réveillez-vous au son du ravin en contrebas.",
      ar: "يوفر هذا الفندق البوتيك مناظر لا مثيل لها لوادي الرمال الشهير والجسور المعلقة. كل غرفة مصممة بعناية لتعظيم المشهد الطبيعي الرائع. استيقظ على صوت الوادي في الأسفل.",
    },
    address: { en: "Gorge Road, Constantine", fr: "Route des Gorges, Constantine", ar: "طريق الوادي، قسنطينة" },
  },
  {
    id: "16",
    category: "hotel",
    city: "Tamanrasset",
    coordinates: { lat: 22.7856, lng: 5.5164 },
    rating: 4.6,
    reviewCount: 287,
    openingHours: "24/7",
    tags: ["Desert", "Eco", "Unique", "Stars"],
    image: "/dztour/images/hotel2.png",
    name: { en: "Tahat Desert Camp", fr: "Camp Désertique Tahat", ar: "مخيم تاهات الصحراوي" },
    description: {
      en: "An extraordinary glamping experience at the foot of Mount Tahat, Algeria's highest peak. Luxury desert tents with private terraces, guided Sahara excursions, camel rides, and the most spectacular star-gazing in Africa.",
      fr: "Une expérience de glamping extraordinaire au pied du Mont Tahat, le plus haut sommet d'Algérie. Tentes de luxe dans le désert avec terrasses privées, excursions guidées au Sahara, randonnées à dos de chameau et l'observation des étoiles la plus spectaculaire d'Afrique.",
      ar: "تجربة تخييم فاخرة رائعة عند سفح جبل تاهات، أعلى قمة في الجزائر. خيام صحراوية فاخرة مع تراسات خاصة ورحلات استكشافية مرشدة في الصحراء وركوب الجمال ومراقبة النجوم الأروع في أفريقيا.",
    },
    address: { en: "Mount Tahat area, Tamanrasset", fr: "Zone du Mont Tahat, Tamanrasset", ar: "منطقة جبل تاهات، تمنراست" },
  },
  {
    id: "17",
    category: "transport",
    city: "Algiers",
    coordinates: { lat: 36.691, lng: 3.2155 },
    rating: 4.2,
    reviewCount: 2341,
    openingHours: "05:00 - 24:00",
    tags: ["Airport", "Shuttle", "Official"],
    image: "/dztour/images/transport1.png",
    name: { en: "Algiers Airport Transfers", fr: "Transferts Aéroport d'Alger", ar: "نقل مطار الجزائر" },
    description: {
      en: "Official taxi and shuttle services operating from Houari Boumediene International Airport. Pre-book your airport transfer for a stress-free arrival. Services available to all major hotels and city districts.",
      fr: "Services officiels de taxi et de navette opérant depuis l'Aéroport International Houari Boumediene. Réservez à l'avance votre transfert aéroportuaire pour une arrivée sans stress. Services disponibles vers tous les grands hôtels et quartiers de la ville.",
      ar: "خدمات التاكسي والحافلات الرسمية تعمل من مطار هواري بومدين الدولي. احجز مسبقاً نقلك من المطار للوصول بدون توتر. الخدمات متاحة لجميع الفنادق الكبرى وأحياء المدينة.",
    },
    address: { en: "Houari Boumediene Airport, Algiers", fr: "Aéroport Houari Boumediene, Alger", ar: "مطار هواري بومدين، الجزائر العاصمة" },
  },
  {
    id: "18",
    category: "transport",
    city: "Algiers",
    coordinates: { lat: 36.7538, lng: 3.0571 },
    rating: 4.5,
    reviewCount: 876,
    openingHours: "06:00 - 23:00",
    tags: ["Metro", "Public", "Fast"],
    image: "/dztour/images/transport2.png",
    name: { en: "Algiers Metro", fr: "Métro d'Alger", ar: "مترو الجزائر" },
    description: {
      en: "Algeria's first metro system, opened in 2011, connects the city center to suburban areas efficiently. Clean, safe, and air-conditioned, the Algiers Metro is the easiest way to navigate the capital without traffic.",
      fr: "Le premier système de métro d'Algérie, ouvert en 2011, relie efficacement le centre-ville aux zones suburbaines. Propre, sûr et climatisé, le métro d'Alger est le moyen le plus simple de naviguer dans la capitale sans circulation.",
      ar: "أول نظام مترو في الجزائر، افتُتح عام 2011، يربط وسط المدينة بالمناطق الضاحية بكفاءة. نظيف وآمن ومكيف، مترو الجزائر هو أسهل طريقة للتنقل في العاصمة دون ازدحام مروري.",
    },
    address: { en: "Metro Network, Algiers", fr: "Réseau Métro, Alger", ar: "شبكة المترو، الجزائر العاصمة" },
  },
  {
    id: "19",
    category: "transport",
    city: "Multiple",
    coordinates: { lat: 36.7369, lng: 3.0886 },
    rating: 4.3,
    reviewCount: 1234,
    openingHours: "24/7",
    tags: ["Intercity", "Comfortable", "Train"],
    image: "/dztour/images/transport1.png",
    name: { en: "SNTF National Train Service", fr: "SNTF Service National de Train", ar: "خدمة SNTF للقطارات الوطنية" },
    description: {
      en: "Algeria's national railway connects major cities including Algiers, Oran, Constantine, and Annaba. Modern trains with comfortable seating, dining cars, and scenic routes through diverse Algerian landscapes make rail travel a pleasure.",
      fr: "Le chemin de fer national algérien relie les grandes villes dont Alger, Oran, Constantine et Annaba. Des trains modernes avec des sièges confortables, des wagons-restaurants et des itinéraires pittoresques à travers les paysages algériens diversifiés rendent le voyage en train agréable.",
      ar: "يربط السكك الحديدية الوطنية الجزائرية المدن الرئيسية بما فيها الجزائر ووهران وقسنطينة وعنابة. قطارات حديثة بمقاعد مريحة وعربات طعام ومسارات خلابة عبر المناظر الجزائرية المتنوعة تجعل السفر بالقطار متعة.",
    },
    address: { en: "Central Stations across Algeria", fr: "Gares Centrales à travers l'Algérie", ar: "المحطات المركزية في جميع أنحاء الجزائر" },
  },
  {
    id: "20",
    category: "transport",
    city: "Algiers",
    coordinates: { lat: 36.7369, lng: 3.1186 },
    rating: 4.4,
    reviewCount: 567,
    openingHours: "07:00 - 22:00",
    tags: ["Taxi", "App", "Reliable"],
    image: "/dztour/images/transport2.png",
    name: { en: "Yassir Ride Service", fr: "Service de Course Yassir", ar: "خدمة ياسير للركوب" },
    description: {
      en: "Algeria's leading ride-hailing app, Yassir operates in major cities with reliable, metered taxi services. Easy to book via mobile app, with transparent pricing and professional drivers who know every corner of their city.",
      fr: "L'application leader de covoiturage en Algérie, Yassir opère dans les grandes villes avec des services de taxi fiables et à compteur. Facile à réserver via l'application mobile, avec des tarifs transparents et des chauffeurs professionnels qui connaissent chaque recoin de leur ville.",
      ar: "تطبيق طلب الرحلات الرائد في الجزائر، ياسير يعمل في المدن الكبرى مع خدمات تاكسي موثوقة ومقننة. سهل الحجز عبر التطبيق المحمول، بتسعير شفاف وسائقين محترفين يعرفون كل زاوية في مدينتهم.",
    },
    address: { en: "Available across Algiers, Oran, Constantine", fr: "Disponible à Alger, Oran, Constantine", ar: "متاح في الجزائر ووهران وقسنطينة" },
  },
  {
    id: "21",
    category: "attraction",
    city: "Bejaia",
    coordinates: { lat: 36.7509, lng: 5.0679 },
    rating: 4.6,
    reviewCount: 521,
    openingHours: "All day",
    tags: ["Beach", "Nature", "Hiking"],
    image: "/dztour/images/bejaia.png",
    name: { en: "Gouraya National Park", fr: "Parc National de Gouraya", ar: "الحديقة الوطنية قوراية" },
    description: {
      en: "A stunning coastal park combining crystal-clear Mediterranean beaches, dramatic cliffs, and lush Kabyle forests. Home to rare Barbary macaques, the park offers superb hiking trails with panoramic views over the Gulf of Bejaia.",
      fr: "Un parc côtier magnifique combinant des plages méditerranéennes cristallines, des falaises dramatiques et de luxuriantes forêts kabyles. Abrite des macaques de Barbarie rares, le parc offre de superbes sentiers de randonnée avec des vues panoramiques sur le Golfe de Béjaïa.",
      ar: "حديقة ساحلية مذهلة تجمع بين شواطئ البحر الأبيض المتوسط الصافية والجروف الدرامية والغابات القبائلية الخضراء. موطن لقرود البربري النادرة، تقدم الحديقة مسارات مشي رائعة مع مناظر بانورامية على خليج بجاية.",
    },
    address: { en: "Bejaia, Bejaia Province", fr: "Béjaïa, Wilaya de Béjaïa", ar: "بجاية، ولاية بجاية" },
  },
  {
    id: "22",
    category: "restaurant",
    city: "Algiers",
    coordinates: { lat: 36.7421, lng: 3.0573 },
    rating: 4.5,
    reviewCount: 698,
    openingHours: "11:00 - 23:00",
    tags: ["Modern", "Fusion", "Rooftop"],
    image: "/dztour/images/restaurant1.png",
    name: { en: "Sofra Rooftop", fr: "Sofra Rooftop", ar: "مطعم سفرة الروفتوب" },
    description: {
      en: "A contemporary rooftop restaurant in central Algiers blending modern Algerian flavors with international techniques. The panoramic terrace offers stunning views of the bay, perfect for romantic dinners and special occasions.",
      fr: "Un restaurant contemporain en terrasse dans le centre d'Alger mêlant les saveurs algériennes modernes aux techniques internationales. La terrasse panoramique offre des vues magnifiques sur la baie, idéale pour les dîners romantiques et les occasions spéciales.",
      ar: "مطعم معاصر على السطح في وسط الجزائر يمزج النكهات الجزائرية الحديثة مع التقنيات الدولية. يوفر الطابق العلوي البانورامي مناظر رائعة على الخليج، مثالي للعشاء الرومانسي والمناسبات الخاصة.",
    },
    address: { en: "Central Algiers", fr: "Centre d'Alger", ar: "وسط الجزائر العاصمة" },
  },
];

export const cities = [...new Set(places.map((p) => p.city))].sort();
export const categories: Category[] = ["attraction", "restaurant", "hotel", "transport"];

export function getPlacesByCategory(category: Category): Place[] {
  return places.filter((p) => p.category === category);
}

export function getPlaceById(id: string): Place | undefined {
  return places.find((p) => p.id === id);
}

export function searchPlaces(query: string, category?: Category, city?: string): Place[] {
  const q = query.toLowerCase();
  return places.filter((p) => {
    const matchQuery = !q ||
      p.name.en.toLowerCase().includes(q) ||
      p.name.fr.toLowerCase().includes(q) ||
      p.name.ar.includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q));
    const matchCategory = !category || p.category === category;
    const matchCity = !city || p.city === city;
    return matchQuery && matchCategory && matchCity;
  });
}
