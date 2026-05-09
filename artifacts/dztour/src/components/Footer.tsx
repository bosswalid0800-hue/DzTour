import { Link } from "wouter";
import { useTranslation } from "react-i18next";

const SOCIAL_LINKS = [
  { icon: "𝕏", label: "Twitter", href: "#" },
  { icon: "f", label: "Facebook", href: "#" },
  { icon: "in", label: "Instagram", href: "#" },
  { icon: "▶", label: "YouTube", href: "#" },
];

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gray-950 text-gray-400 mt-20">
      {/* Top banner */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-black text-xl mb-1">Ready to Discover Algeria?</h3>
            <p className="text-white/80 text-sm">Join thousands of travelers exploring Algeria with DzTour.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/register" className="px-5 py-2.5 bg-white text-amber-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-all active:scale-95 shadow-md">
              Create Free Account
            </Link>
            <Link href="/join" className="px-5 py-2.5 bg-white/15 hover:bg-white/25 text-white rounded-xl font-bold text-sm border border-white/30 transition-all active:scale-95">
              Partner with Us
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-md">
                <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
              </div>
              <div>
                <span className="font-black text-xl text-white">Dz<span className="text-amber-500">Tour</span></span>
                <p className="text-xs text-gray-500 leading-none">Algeria Tourism</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed mb-5">{t("footer.tagline")}</p>
            <div className="flex gap-2">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 bg-gray-800 hover:bg-amber-500 text-gray-400 hover:text-white rounded-lg flex items-center justify-center text-sm font-bold transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">Explore</h4>
            <div className="flex flex-col gap-3">
              {[
                { href: "/attractions", icon: "🏛️", label: "Attractions" },
                { href: "/hotels", icon: "🏨", label: "Hotels & Airbnb" },
                { href: "/restaurants", icon: "🍽️", label: "Restaurants" },
                { href: "/guides", icon: "🧭", label: "Tourist Guides" },
                { href: "/transport", icon: "🚗", label: "Transport" },
                { href: "/activities", icon: "🎯", label: "Activities & Events" },
                { href: "/shops", icon: "🛍️", label: "Local Shops" },
                { href: "/map", icon: "🗺️", label: "GPS Map" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-amber-400 transition-colors group"
                >
                  <span className="text-base group-hover:scale-110 transition-transform">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">Top Destinations</h4>
            <div className="flex flex-col gap-3">
              {[
                { name: "Algiers", ar: "الجزائر" },
                { name: "Oran", ar: "وهران" },
                { name: "Constantine", ar: "قسنطينة" },
                { name: "Annaba", ar: "عنابة" },
                { name: "Bejaia", ar: "بجاية" },
                { name: "Tlemcen", ar: "تلمسان" },
                { name: "Ghardaia", ar: "غرداية" },
                { name: "Tamanrasset", ar: "تمنراست" },
                { name: "Tipaza", ar: "تيبازة" },
              ].map((city) => (
                <Link key={city.name} href={`/search?city=${city.name}`} className="flex items-center justify-between text-sm text-gray-500 hover:text-amber-400 transition-colors group">
                  <span className="group-hover:translate-x-0.5 transition-transform">{city.name}</span>
                  <span className="text-xs text-gray-600 group-hover:text-amber-500 transition-colors font-arabic">{city.ar}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Company & Contact */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">Company</h4>
            <div className="flex flex-col gap-3 mb-8">
              {[
                { href: "/join", label: "Become a Partner" },
                { href: "/admin", label: "Admin Dashboard" },
                { href: "/partner", label: "Partner Dashboard" },
                { href: "/search", label: "Search Places" },
                { href: "/favorites", label: "My Favorites" },
                { href: "/bookings", label: "My Bookings" },
              ].map((link) => (
                <Link key={link.href} href={link.href} className="text-sm text-gray-500 hover:text-amber-400 transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>

            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4">Contact</h4>
            <div className="flex flex-col gap-2.5 text-sm text-gray-500">
              <a href="mailto:hello@dztour.dz" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
                <span>📧</span> hello@dztour.dz
              </a>
              <a href="tel:+21321000000" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
                <span>📞</span> +213 21 000 000
              </a>
              <span className="flex items-center gap-2">
                <span>📍</span> Algiers, Algeria 🇩🇿
              </span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} DzTour Guide. {t("footer.rights")}.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <a href="#" className="hover:text-gray-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Cookie Policy</a>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <span>Made with</span>
            <span className="text-red-500 text-sm">♥</span>
            <span>for Algeria 🇩🇿</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
