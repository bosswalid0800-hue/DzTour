import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { Mail, Phone, MapPin, ExternalLink, Info, MessageSquare, FileText, Shield, Tag } from "lucide-react";

const SOCIAL_LINKS = [
  {
    label: "Twitter / X",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gray-950 text-gray-400 mt-20">
      {/* Top CTA banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 end-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 start-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 relative flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-black text-xl mb-1">{t("footer.discover")}</h3>
            <p className="text-white/80 text-sm">{t("footer.discoverSub")}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/register" className="px-5 py-2.5 bg-white text-amber-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-all active:scale-95 shadow-md">
              {t("footer.createAccount")}
            </Link>
            <Link href="/join" className="px-5 py-2.5 bg-white/15 hover:bg-white/25 text-white rounded-xl font-bold text-sm border border-white/30 transition-all active:scale-95">
              {t("footer.partnerWith")}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-900/30">
                <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
              </div>
              <div>
                <span className="font-black text-xl text-white">Dz<span className="text-amber-400">Tour</span></span>
                <p className="text-xs text-gray-600 leading-none font-medium">Algeria Tourism</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">{t("footer.tagline")}</p>

            {/* Social icons */}
            <div className="flex gap-2.5">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 bg-gray-800/80 hover:bg-amber-500 text-gray-400 hover:text-white rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-lg hover:shadow-amber-500/25 border border-gray-700/50 hover:border-amber-500"
                >
                  {s.icon}
                </a>
              ))}
            </div>

            {/* App store badges */}
            <div className="mt-6 flex flex-col gap-2">
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wider mb-1">Mobile App</p>
              <a href="#" className="flex items-center gap-2 bg-gray-800/60 hover:bg-gray-800 text-white rounded-xl px-3 py-2 border border-gray-700/50 transition-all group w-fit">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-300 group-hover:text-white">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                <div>
                  <p className="text-[9px] text-gray-400 leading-none">Download on the</p>
                  <p className="text-xs font-bold leading-tight">App Store</p>
                </div>
              </a>
              <a href="#" className="flex items-center gap-2 bg-gray-800/60 hover:bg-gray-800 text-white rounded-xl px-3 py-2 border border-gray-700/50 transition-all group w-fit">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-300 group-hover:text-white">
                  <path d="M3.18 23.8c.28.16.6.2.9.12l11.37-6.57L12.06 14l-8.88 9.8zM.54 2.1C.2 2.4 0 2.88 0 3.5v17c0 .62.2 1.1.54 1.4L.65 22 12.56 10.09v-.28L.65 2.02.54 2.1zm19.26 8.55l-2.62-1.51-3.18 3.18 3.18 3.18 2.65-1.53c.76-.43.76-1.14-.03-1.32zM4.08.22L15.45 6.8 12.06 10.2 3.18.4c.26-.18.57-.24.9-.18z" />
                </svg>
                <div>
                  <p className="text-[9px] text-gray-400 leading-none">Get it on</p>
                  <p className="text-xs font-bold leading-tight">Google Play</p>
                </div>
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">{t("footer.explore")}</h4>
            <div className="flex flex-col gap-3">
              {[
                { href: "/attractions", labelKey: "categories.attraction" },
                { href: "/hotels", labelKey: "categories.hotel" },
                { href: "/restaurants", labelKey: "categories.restaurant" },
                { href: "/guides", labelKey: "categories.guide" },
                { href: "/transport", labelKey: "categories.transport" },
                { href: "/activities", labelKey: "categories.activity" },
                { href: "/shops", labelKey: "categories.shop" },
                { href: "/map", labelKey: "nav.map" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-gray-500 hover:text-amber-400 transition-colors flex items-center gap-1.5 group"
                >
                  <span className="w-1 h-1 rounded-full bg-gray-700 group-hover:bg-amber-500 transition-colors shrink-0" />
                  {t(link.labelKey)}
                </Link>
              ))}
            </div>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">{t("footer.destinations")}</h4>
            <div className="flex flex-col gap-3">
              {[
                { name: "Tipaza", ar: "تيبازة", href: "/tipaza" },
                { name: "Algiers", ar: "الجزائر", href: "/algiers" },
                { name: "Oran", ar: "وهران", href: "/oran" },
                { name: "Constantine", ar: "قسنطينة", href: "/constantine" },
                { name: "Ghardaia", ar: "غرداية", href: "/ghardaia" },
                { name: "Annaba", ar: "عنابة", href: "/search?city=Annaba" },
                { name: "Bejaia", ar: "بجاية", href: "/search?city=Bejaia" },
                { name: "Tlemcen", ar: "تلمسان", href: "/search?city=Tlemcen" },
                { name: "Tamanrasset", ar: "تمنراست", href: "/search?city=Tamanrasset" },
              ].map((city) => (
                <Link key={city.name} href={city.href} className="flex items-center justify-between text-sm text-gray-500 hover:text-amber-400 transition-colors group">
                  <span className="group-hover:translate-x-0.5 transition-transform flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-gray-700 group-hover:bg-amber-500 transition-colors shrink-0" />
                    {city.name}
                  </span>
                  <span className="text-xs text-gray-600 group-hover:text-amber-600 transition-colors">{city.ar}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Company & Contact */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">{t("footer.company")}</h4>
            <div className="flex flex-col gap-3 mb-8">
              {[
                { href: "/about", label: "About DzTour", Icon: Info },
                { href: "/contact", label: "Contact Us", Icon: MessageSquare },
                { href: "/pricing", label: "Partner Pricing", Icon: Tag },
                { href: "/payment", label: "Pay Subscription", Icon: Tag },
                { href: "/join", labelKey: "nav.becomePartner", Icon: ExternalLink },
                { href: "/search", labelKey: "nav.search", Icon: ExternalLink },
                { href: "/bookings", labelKey: "nav.myBookings", Icon: ExternalLink },
              ].map((link) => (
                <Link key={link.href} href={link.href} className="text-sm text-gray-500 hover:text-amber-400 transition-colors flex items-center gap-1.5 group">
                  <span className="w-1 h-1 rounded-full bg-gray-700 group-hover:bg-amber-500 transition-colors shrink-0" />
                  {"label" in link ? link.label : t(link.labelKey as string)}
                </Link>
              ))}
            </div>

            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4">{t("footer.contact")}</h4>
            <div className="flex flex-col gap-3 text-sm text-gray-500">
              <a href="mailto:dztour.algeria@gmail.com" className="flex items-center gap-2.5 hover:text-amber-400 transition-colors group">
                <div className="w-7 h-7 rounded-lg bg-gray-800 group-hover:bg-amber-500/20 flex items-center justify-center transition-colors shrink-0">
                  <Mail className="w-3.5 h-3.5 group-hover:text-amber-400" />
                </div>
                dztour.algeria@gmail.com
              </a>
              <a href="https://wa.me/213557303447" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-green-400 transition-colors group">
                <div className="w-7 h-7 rounded-lg bg-gray-800 group-hover:bg-green-500/20 flex items-center justify-center transition-colors shrink-0">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 group-hover:text-green-400">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </div>
                +213 557 303 447
              </a>
              <a href="tel:+213557303447" className="flex items-center gap-2.5 hover:text-amber-400 transition-colors group">
                <div className="w-7 h-7 rounded-lg bg-gray-800 group-hover:bg-amber-500/20 flex items-center justify-center transition-colors shrink-0">
                  <Phone className="w-3.5 h-3.5 group-hover:text-amber-400" />
                </div>
                +213 557 303 447
              </a>
              <span className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gray-800 flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                Algiers, Algeria 🇩🇿
              </span>
            </div>

            {/* Trust badges */}
            <div className="mt-6 flex flex-wrap gap-2">
              <div className="flex items-center gap-1.5 bg-gray-800/60 border border-gray-700/50 rounded-lg px-2.5 py-1.5 text-xs text-gray-400">
                <span className="text-green-400">✓</span> Secure Payments
              </div>
              <div className="flex items-center gap-1.5 bg-gray-800/60 border border-gray-700/50 rounded-lg px-2.5 py-1.5 text-xs text-gray-400">
                <span className="text-amber-400">★</span> 4.8 Rating
              </div>
              <div className="flex items-center gap-1.5 bg-gray-800/60 border border-gray-700/50 rounded-lg px-2.5 py-1.5 text-xs text-gray-400">
                <ExternalLink className="w-3 h-3" /> ISO Certified
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} DzTour Guide. {t("footer.rights")}.
          </p>
          <div className="flex items-center gap-5 text-xs text-gray-600">
            <Link href="/privacy" className="hover:text-amber-400 transition-colors flex items-center gap-1"><Shield className="w-3 h-3" />{t("footer.privacy")}</Link>
            <Link href="/terms" className="hover:text-amber-400 transition-colors flex items-center gap-1"><FileText className="w-3 h-3" />{t("footer.terms")}</Link>
            <Link href="/about" className="hover:text-amber-400 transition-colors flex items-center gap-1"><Info className="w-3 h-3" />About</Link>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <span>{t("footer.madeWith")}</span>
            <span className="text-red-500 text-sm animate-pulse">♥</span>
            <span>{t("footer.forAlgeria")} 🇩🇿</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
