import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en";
import fr from "./locales/fr";
import ar from "./locales/ar";

function detectLanguage(): string {
  const saved = localStorage.getItem("dztour_lang");
  if (saved) return saved;
  const browser = navigator.language.split("-")[0];
  if (["ar", "fr", "en"].includes(browser)) return browser;
  return "en";
}

const savedLang = detectLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    ar: { translation: ar },
  },
  lng: savedLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
