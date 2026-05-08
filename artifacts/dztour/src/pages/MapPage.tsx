import { useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { places } from "@/data/places";

// Fix leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const CATEGORY_COLORS: Record<string, string> = {
  attraction: "#f59e0b",
  restaurant: "#f43f5e",
  hotel: "#6366f1",
  transport: "#14b8a6",
};

function createIcon(category: string) {
  const color = CATEGORY_COLORS[category] || "#f59e0b";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="28" height="42">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 9 12 24 12 24s12-15 12-24C24 5.37 18.63 0 12 0z" fill="${color}"/>
    <circle cx="12" cy="12" r="5" fill="white"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [28, 42],
    iconAnchor: [14, 42],
    popupAnchor: [0, -42],
  });
}

const CATEGORY_FILTERS = ["all", "attraction", "restaurant", "hotel", "transport"];

export default function MapPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const [filter, setFilter] = useState("all");

  const filtered = places.filter((p) => filter === "all" || p.category === filter);

  return (
    <div className="flex flex-col h-screen pt-16">
      {/* Filter bar */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center gap-2 overflow-x-auto shrink-0 z-10">
        <span className="text-sm font-semibold text-gray-600 dark:text-gray-400 shrink-0">{t("search.filters")}:</span>
        {CATEGORY_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all shrink-0 ${
              filter === f
                ? "bg-amber-500 border-amber-500 text-white"
                : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            {f === "all" ? t("search.all") : t(`categories.${f}`)}
          </button>
        ))}
        <span className="ms-auto text-xs text-gray-400 shrink-0">{filtered.length} places</span>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={[28.0339, 1.6596]}
          zoom={5}
          style={{ height: "100%", width: "100%" }}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filtered.map((place) => (
            <Marker
              key={place.id}
              position={[place.coordinates.lat, place.coordinates.lng]}
              icon={createIcon(place.category)}
            >
              <Popup maxWidth={250}>
                <div className="p-1">
                  <div className="flex items-start gap-2 mb-2">
                    <div style={{ backgroundColor: CATEGORY_COLORS[place.category] }} className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {place.category[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-gray-900 leading-tight">
                        {place.name[lang] || place.name.en}
                      </h4>
                      <p className="text-xs text-gray-500">{place.city}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 24 24">
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                    <span className="text-xs font-semibold">{place.rating.toFixed(1)}</span>
                    <span className="text-xs text-gray-400">({place.reviewCount})</span>
                  </div>
                  <a
                    href={`/dztour/place/${place.id}`}
                    className="inline-block w-full text-center px-3 py-1.5 bg-amber-500 text-white text-xs font-semibold rounded-lg"
                  >
                    {t("map.viewPlace")}
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div className="absolute bottom-6 start-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-3 z-[1000]">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">Legend</p>
          {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
            <div key={cat} className="flex items-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs text-gray-600 dark:text-gray-300">{t(`categories.${cat}`)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
