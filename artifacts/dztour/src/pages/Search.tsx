import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { places, cities, type Category } from "@/data/places";
import PlaceCard from "@/components/PlaceCard";

export default function Search() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [city, setCity] = useState("");

  const results = useMemo(() => {
    return places.filter((p) => {
      const q = query.toLowerCase();
      const matchQ = !q ||
        p.name.en.toLowerCase().includes(q) ||
        p.name.fr.toLowerCase().includes(q) ||
        p.name.ar.includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchCat = !category || p.category === category;
      const matchCity = !city || p.city === city;
      return matchQ && matchCat && matchCity;
    });
  }, [query, category, city]);

  const CATS: { value: Category | ""; label: string }[] = [
    { value: "", label: t("search.all") },
    { value: "attraction", label: t("categories.attraction") },
    { value: "restaurant", label: t("categories.restaurant") },
    { value: "hotel", label: t("categories.hotel") },
    { value: "transport", label: t("categories.transport") },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{t("nav.search")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{results.length} {t("search.results")}</p>
        </div>

        {/* Search input */}
        <div className="relative mb-6">
          <svg className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search.placeholder")}
            autoFocus
            className="w-full ps-12 pe-4 py-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-base shadow-sm"
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute end-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          {/* Category */}
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  category === c.value
                    ? "bg-amber-500 border-amber-500 text-white shadow-sm"
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-amber-300"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* City */}
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
          >
            <option value="">{t("search.all")} {t("search.city")}</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t("search.noResults")}</h3>
            <p className="text-gray-500 dark:text-gray-400">Try different keywords or remove filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((place, i) => (
              <PlaceCard key={place.id} place={place} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
