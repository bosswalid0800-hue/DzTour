import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Lang = "en" | "fr" | "ar";

const LANG_KEY = "dztour_lang";

const translations = {
  en: {
    home: "Home",
    explore: "Explore",
    search: "Search",
    favorites: "Favorites",
    profile: "Profile",
    discoverAlgeria: "Discover Algeria",
    tagline: "Explore the land of ancient wonders, golden deserts & azure shores",
    searchPlaces: "Search cities, places, attractions...",
    featuredDest: "Featured Destinations",
    viewAll: "View All",
    popularCities: "Popular Cities",
    topRated: "Top Rated Places",
    bestHotels: "Best Hotels",
    tipazaTitle: "Tipaza — Where History Meets the Sea",
    tipazaBadge: "Featured Destination",
    tipazaDesc:
      "UNESCO World Heritage Site with breathtaking Roman ruins overlooking the Mediterranean",
    exploreNow: "Explore Now",
    becomePartner: "Become a Partner",
    attractions: "Attractions",
    hotels: "Hotels",
    restaurants: "Restaurants",
    transport: "Transport",
    guides: "Guides",
    activities: "Activities",
    shops: "Shops",
    bookNow: "Book Now",
    loginToBook: "Login to Book",
    addToFav: "Save",
    removeFromFav: "Saved",
    login: "Login",
    register: "Sign Up",
    logout: "Logout",
    myBookings: "My Bookings",
    noFavorites: "No favorites yet",
    noFavDesc: "Save places you love and they'll appear here",
    loginRequired: "Sign in to see your favorites",
    loginRequiredDesc: "Create an account to save places and make bookings",
    email: "Email",
    password: "Password",
    name: "Full Name",
    loginBtn: "Sign In",
    registerBtn: "Create Account",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    description: "Description",
    amenities: "Amenities",
    reviews: "Reviews",
    writeReview: "Write a Review",
    submitReview: "Submit",
    yourComment: "Share your experience...",
    rating: "Rating",
    bookingDate: "Check-in Date",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Guests",
    totalPrice: "Total Price",
    confirm: "Confirm Booking",
    cancel: "Cancel",
    noBookings: "No bookings yet",
    noBookingsDesc: "Explore and book amazing places across Algeria",
    pending: "Pending",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    searchResults: "Search Results",
    allCategories: "All",
    noResults: "No results found",
    noResultsDesc: "Try a different search term or category",
    places: "places",
    language: "Language",
    darkMode: "Dark Mode",
    settings: "Settings",
    aboutApp: "About DzTour",
    contactUs: "Contact Us",
    perNight: "/night",
    reviews_count: "reviews",
  },
  fr: {
    home: "Accueil",
    explore: "Explorer",
    search: "Rechercher",
    favorites: "Favoris",
    profile: "Profil",
    discoverAlgeria: "Découvrir l'Algérie",
    tagline:
      "Explorez le pays des merveilles antiques, des déserts dorés et des rivages azurs",
    searchPlaces: "Chercher villes, lieux, attractions...",
    featuredDest: "Destinations Vedettes",
    viewAll: "Voir tout",
    popularCities: "Villes Populaires",
    topRated: "Mieux Notés",
    bestHotels: "Meilleurs Hôtels",
    tipazaTitle: "Tipaza — Là où l'histoire rencontre la mer",
    tipazaBadge: "Destination Vedette",
    tipazaDesc:
      "Site du patrimoine mondial de l'UNESCO avec des ruines romaines donnant sur la Méditerranée",
    exploreNow: "Explorer",
    becomePartner: "Devenir Partenaire",
    attractions: "Attractions",
    hotels: "Hôtels",
    restaurants: "Restaurants",
    transport: "Transport",
    guides: "Guides",
    activities: "Activités",
    shops: "Boutiques",
    bookNow: "Réserver",
    loginToBook: "Connexion pour réserver",
    addToFav: "Enregistrer",
    removeFromFav: "Enregistré",
    login: "Connexion",
    register: "S'inscrire",
    logout: "Déconnexion",
    myBookings: "Mes Réservations",
    noFavorites: "Pas encore de favoris",
    noFavDesc: "Sauvegardez les lieux que vous aimez",
    loginRequired: "Connectez-vous pour voir vos favoris",
    loginRequiredDesc: "Créez un compte pour sauvegarder des lieux",
    email: "E-mail",
    password: "Mot de passe",
    name: "Nom complet",
    loginBtn: "Se connecter",
    registerBtn: "Créer un compte",
    noAccount: "Pas encore de compte ?",
    haveAccount: "Vous avez déjà un compte ?",
    description: "Description",
    amenities: "Équipements",
    reviews: "Avis",
    writeReview: "Écrire un avis",
    submitReview: "Soumettre",
    yourComment: "Partagez votre expérience...",
    rating: "Note",
    bookingDate: "Date d'arrivée",
    checkIn: "Arrivée",
    checkOut: "Départ",
    guests: "Voyageurs",
    totalPrice: "Prix total",
    confirm: "Confirmer la réservation",
    cancel: "Annuler",
    noBookings: "Pas encore de réservations",
    noBookingsDesc: "Explorez et réservez des lieux en Algérie",
    pending: "En attente",
    confirmed: "Confirmé",
    cancelled: "Annulé",
    searchResults: "Résultats",
    allCategories: "Tous",
    noResults: "Aucun résultat",
    noResultsDesc: "Essayez un autre terme de recherche",
    places: "lieux",
    language: "Langue",
    darkMode: "Mode sombre",
    settings: "Paramètres",
    aboutApp: "À propos de DzTour",
    contactUs: "Nous contacter",
    perNight: "/nuit",
    reviews_count: "avis",
  },
  ar: {
    home: "الرئيسية",
    explore: "استكشاف",
    search: "بحث",
    favorites: "المفضلة",
    profile: "الملف الشخصي",
    discoverAlgeria: "اكتشف الجزائر",
    tagline: "استكشف أرض العجائب القديمة والصحاري الذهبية والشواطئ الزرقاء",
    searchPlaces: "ابحث عن المدن والأماكن والمعالم...",
    featuredDest: "وجهات مميزة",
    viewAll: "عرض الكل",
    popularCities: "المدن الشعبية",
    topRated: "الأعلى تقييماً",
    bestHotels: "أفضل الفنادق",
    tipazaTitle: "تيبازة — حيث يلتقي التاريخ بالبحر",
    tipazaBadge: "وجهة مميزة",
    tipazaDesc:
      "موقع تراث عالمي لليونسكو مع أطلال رومانية رائعة تطل على البحر المتوسط",
    exploreNow: "استكشف الآن",
    becomePartner: "كن شريكاً",
    attractions: "معالم",
    hotels: "فنادق",
    restaurants: "مطاعم",
    transport: "نقل",
    guides: "مرشدون",
    activities: "أنشطة",
    shops: "متاجر",
    bookNow: "احجز الآن",
    loginToBook: "سجل للحجز",
    addToFav: "حفظ",
    removeFromFav: "محفوظ",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    logout: "تسجيل الخروج",
    myBookings: "حجوزاتي",
    noFavorites: "لا توجد مفضلة بعد",
    noFavDesc: "احفظ الأماكن التي تحبها وستظهر هنا",
    loginRequired: "سجل الدخول لرؤية مفضلتك",
    loginRequiredDesc: "أنشئ حساباً لحفظ الأماكن والحجز",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم الكامل",
    loginBtn: "تسجيل الدخول",
    registerBtn: "إنشاء حساب",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    description: "الوصف",
    amenities: "المرافق",
    reviews: "التقييمات",
    writeReview: "اكتب تقييماً",
    submitReview: "إرسال",
    yourComment: "شارك تجربتك...",
    rating: "التقييم",
    bookingDate: "تاريخ الوصول",
    checkIn: "تاريخ الوصول",
    checkOut: "تاريخ المغادرة",
    guests: "الضيوف",
    totalPrice: "السعر الإجمالي",
    confirm: "تأكيد الحجز",
    cancel: "إلغاء",
    noBookings: "لا توجد حجوزات بعد",
    noBookingsDesc: "استكشف واحجز أماكن رائعة في الجزائر",
    pending: "قيد الانتظار",
    confirmed: "مؤكد",
    cancelled: "ملغي",
    searchResults: "نتائج البحث",
    allCategories: "الكل",
    noResults: "لا توجد نتائج",
    noResultsDesc: "جرب مصطلح بحث أو فئة مختلفة",
    places: "مكان",
    language: "اللغة",
    darkMode: "الوضع الداكن",
    settings: "الإعدادات",
    aboutApp: "عن DzTour",
    contactUs: "اتصل بنا",
    perNight: "/ليلة",
    reviews_count: "تقييم",
  },
};

export type TranslationKey = keyof (typeof translations)["en"];

interface LangContextValue {
  lang: Lang;
  t: (key: TranslationKey) => string;
  setLang: (lang: Lang) => void;
  isRTL: boolean;
}

const LangContext = createContext<LangContextValue>({
  lang: "en",
  t: (key) => key,
  setLang: () => {},
  isRTL: false,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((saved) => {
      if (saved === "en" || saved === "fr" || saved === "ar") {
        setLangState(saved);
      }
    });
  }, []);

  const setLang = useCallback(async (newLang: Lang) => {
    setLangState(newLang);
    await AsyncStorage.setItem(LANG_KEY, newLang);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[lang][key] ?? translations.en[key] ?? key;
    },
    [lang]
  );

  return (
    <LangContext.Provider
      value={{ lang, t, setLang, isRTL: lang === "ar" }}
    >
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
