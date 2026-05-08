import { Link } from "wouter";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gray-900 dark:bg-black text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
              </div>
              <span className="font-bold text-lg text-white">Dz<span className="text-amber-500">Tour</span></span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">{t("footer.tagline")}</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">Explore</h4>
            <div className="flex flex-col gap-2">
              {[
                { href: "/attractions", label: t("nav.attractions") },
                { href: "/restaurants", label: t("nav.restaurants") },
                { href: "/hotels", label: t("nav.hotels") },
                { href: "/transport", label: t("nav.transport") },
                { href: "/map", label: t("nav.map") },
              ].map((link) => (
                <Link key={link.href} href={link.href} className="text-sm text-gray-400 hover:text-amber-400 transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">Algeria</h4>
            <div className="flex flex-col gap-2 text-sm text-gray-400">
              <span>Algiers • Oran • Constantine</span>
              <span>Annaba • Bejaia • Tlemcen</span>
              <span>Ghardaia • Tamanrasset • Biskra</span>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} DzTour Guide. {t("footer.rights")}.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Made with</span>
            <span className="text-red-400">♥</span>
            <span className="text-xs text-gray-500">for Algeria</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
