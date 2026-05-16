import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ChevronDown, MessageCircle, Mail, Phone } from "lucide-react";
import { Link } from "wouter";

const FAQS = {
  en: [
    {
      cat: "General",
      items: [
        { q: "What is DzTour?", a: "DzTour is Algeria's leading tourism super-app connecting travelers with hotels, restaurants, tourist attractions, taxi drivers, and local guides across all 58 wilayas of Algeria." },
        { q: "Is DzTour free to use?", a: "Yes! DzTour is completely free for travelers. You can browse, search, and book services without any subscription fee." },
        { q: "Which languages does DzTour support?", a: "DzTour supports Arabic, French, and English with full RTL support for Arabic." },
        { q: "Is DzTour available as a mobile app?", a: "We are actively developing native Android and iOS apps. For now, our website is fully responsive and works great on mobile." },
      ],
    },
    {
      cat: "Bookings",
      items: [
        { q: "How do I book a hotel?", a: "Find a hotel, click on it to view full details, then click the 'Book Now' button. Fill in your check-in/check-out dates, number of guests, and any notes — then confirm." },
        { q: "Can I cancel a booking?", a: "Yes, you can cancel a booking from your 'My Bookings' page as long as it hasn't been confirmed by the partner yet." },
        { q: "How do I know my booking is confirmed?", a: "Once confirmed by the partner, your booking status changes to 'Confirmed'. You'll also receive a notification on the platform." },
        { q: "What payment methods are accepted?", a: "We accept BaridiMob, CCP, Edahabia, and international bank transfers. More payment methods are being added." },
      ],
    },
    {
      cat: "Partners & Business",
      items: [
        { q: "How can I list my business on DzTour?", a: "Register an account and select 'Partner' as your role. Once approved, you'll get access to the Partner Dashboard where you can add hotels, restaurants, or services." },
        { q: "Is there a fee to list my business?", a: "We offer a free listing plan. Premium plans with more visibility and features are available at competitive prices." },
        { q: "How long does it take to get approved?", a: "Most listings are reviewed within 24–48 hours. You'll be notified by email once approved." },
        { q: "Can I upload photos of my business?", a: "Yes! You can upload multiple high-quality photos of your establishment directly from the partner dashboard." },
      ],
    },
    {
      cat: "Account & Security",
      items: [
        { q: "How do I create an account?", a: "Click 'Register' in the top navigation, fill in your name, email, and password. You can register as a regular user or as a partner." },
        { q: "I forgot my password. What do I do?", a: "Use the 'Forgot Password' link on the login page. A reset link will be sent to your email." },
        { q: "Is my personal data safe?", a: "Absolutely. We follow strict data privacy policies in compliance with Algerian law. Your data is encrypted and never sold to third parties." },
        { q: "Can I delete my account?", a: "Yes. Contact us at dztour.algeria@gmail.com and we'll process your account deletion within 72 hours." },
      ],
    },
    {
      cat: "Reviews & Ratings",
      items: [
        { q: "How do I leave a review?", a: "Visit any hotel, restaurant, or attraction page and scroll to the Reviews section. You must be logged in to leave a review." },
        { q: "Can reviews be edited or deleted?", a: "You can contact our support team to edit or delete a review you've submitted." },
        { q: "How is the star rating calculated?", a: "Ratings are calculated as a simple average of all submitted reviews for each listing." },
        { q: "Are reviews moderated?", a: "Yes, our team monitors reviews to ensure they are genuine, respectful, and relevant." },
      ],
    },
  ],
  fr: [
    {
      cat: "Général",
      items: [
        { q: "Qu'est-ce que DzTour ?", a: "DzTour est la principale super-application touristique d'Algérie, connectant les voyageurs avec des hôtels, restaurants, sites touristiques, taxis et guides locaux dans les 58 wilayas." },
        { q: "DzTour est-il gratuit ?", a: "Oui ! DzTour est entièrement gratuit pour les voyageurs. Naviguez, recherchez et réservez des services sans abonnement." },
        { q: "Quelles langues DzTour prend-il en charge ?", a: "DzTour prend en charge l'arabe, le français et l'anglais avec un support RTL complet pour l'arabe." },
      ],
    },
  ],
  ar: [
    {
      cat: "عام",
      items: [
        { q: "ما هو DzTour؟", a: "DzTour هو تطبيق السياحة الرائد في الجزائر، الذي يربط المسافرين بالفنادق والمطاعم والمعالم السياحية وسائقي التاكسي والمرشدين المحليين في جميع أنحاء الجزائر." },
        { q: "هل DzTour مجاني؟", a: "نعم! DzTour مجاني تمامًا للمسافرين. يمكنك تصفح وحجز الخدمات دون أي رسوم اشتراك." },
        { q: "ما اللغات التي يدعمها DzTour؟", a: "يدعم DzTour العربية والفرنسية والإنجليزية مع دعم كامل للكتابة من اليمين لليسار." },
      ],
    },
  ],
};

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-start bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
      >
        <span className="font-semibold text-gray-900 dark:text-white pe-4">{q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0 text-amber-500">
          <ChevronDown size={20} />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5 pt-2 bg-amber-50/50 dark:bg-amber-900/10 text-gray-600 dark:text-gray-300 text-sm leading-relaxed border-t border-amber-100 dark:border-amber-900/30">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FaqPage() {
  const { i18n } = useTranslation();
  const lang = (i18n.language as "en" | "fr" | "ar") in FAQS ? (i18n.language as "en" | "fr" | "ar") : "en";
  const faqs = FAQS[lang].length > 1 ? FAQS[lang] : FAQS.en;
  const [activeSearch, setActiveSearch] = useState("");

  const filtered = faqs.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      !activeSearch ||
      item.q.toLowerCase().includes(activeSearch.toLowerCase()) ||
      item.a.toLowerCase().includes(activeSearch.toLowerCase())
    ),
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
      {/* Hero */}
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white py-16 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-5xl mb-4">❓</div>
          <h1 className="text-4xl font-extrabold mb-3">Frequently Asked Questions</h1>
          <p className="text-amber-100 text-lg mb-8 max-w-xl mx-auto">Find answers to common questions about DzTour</p>
          <div className="max-w-lg mx-auto">
            <input
              type="text"
              placeholder="Search questions..."
              value={activeSearch}
              onChange={e => setActiveSearch(e.target.value)}
              className="w-full px-5 py-3.5 rounded-2xl text-gray-900 font-medium shadow-xl focus:outline-none focus:ring-4 focus:ring-white/30"
            />
          </div>
        </motion.div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-10">
        {filtered.map((cat, ci) => (
          <motion.div key={cat.cat} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.08 }}>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-6 bg-amber-500 rounded-full inline-block" />
              {cat.cat}
            </h2>
            <div className="space-y-3">
              {cat.items.map((item, i) => (
                <FaqItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-semibold">No questions found for "{activeSearch}"</p>
          </div>
        )}

        {/* Contact CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-3xl p-8 text-center">
          <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">Still have questions?</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Our support team is here to help</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="https://wa.me/213557303447" target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-2xl transition-all">
              <MessageCircle size={18} /> WhatsApp
            </a>
            <a href="mailto:dztour.algeria@gmail.com"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl transition-all">
              <Mail size={18} /> Email Us
            </a>
            <Link href="/contact"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
              <Phone size={18} /> Contact Form
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
