import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { api, type ApiListing } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin, Navigation, Star, ExternalLink,
  ChevronRight, X, Locate, Hotel, UtensilsCrossed,
  Landmark, Car, Compass, AlertCircle, Home as HomeIcon, List, Map,
} from "lucide-react";

// CartoDB Voyager — beautiful free tile layer
const TILE_URL = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

const TYPE_CONFIG: Record<string, { color: string; emoji: string; bg: string }> = {
  attraction: { color: "#f59e0b", emoji: "🏛️", bg: "bg-amber-500" },
  restaurant: { color: "#ef4444", emoji: "🍽️", bg: "bg-red-500" },
  hotel:       { color: "#6366f1", emoji: "🏨", bg: "bg-indigo-500" },
  airbnb:      { color: "#ec4899", emoji: "🏠", bg: "bg-pink-500" },
  car_rental:  { color: "#14b8a6", emoji: "🚗", bg: "bg-teal-500" },
  taxi:        { color: "#eab308", emoji: "🚕", bg: "bg-yellow-500" },
  guide:       { color: "#10b981", emoji: "🧭", bg: "bg-emerald-500" },
  emergency:   { color: "#dc2626", emoji: "🚑", bg: "bg-red-600" },
};

const CITY_CENTERS: Record<string, [number, number]> = {
  All:          [28.0339, 1.6596],
  Tipaza:       [36.5941, 2.4503],
  Algiers:      [36.7525, 3.0420],
  Oran:         [35.6988, -0.6346],
  Constantine:  [36.3650, 6.6147],
  Ghardaia:     [32.4908, 3.6744],
  Tamanrasset:  [22.7850, 5.5228],
};

function createMarker(type: string, selected = false): L.DivIcon {
  const cfg = TYPE_CONFIG[type] ?? TYPE_CONFIG.attraction;
  const s = selected ? 48 : 38;
  const fs = selected ? 22 : 17;
  return L.divIcon({
    html: `<div style="
      width:${s}px;height:${s}px;
      background:${cfg.color};
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      border:3px solid white;
      box-shadow:0 4px 14px rgba(0,0,0,0.35);
      display:flex;align-items:center;justify-content:center;
      transition:all 0.15s;
    "><span style="transform:rotate(45deg);font-size:${fs}px;line-height:1">${cfg.emoji}</span></div>`,
    className: "",
    iconSize: [s, s],
    iconAnchor: [s / 2, s],
    popupAnchor: [0, -(s + 6)],
  });
}

function createUserMarker(): L.DivIcon {
  return L.divIcon({
    html: `<div style="position:relative;width:24px;height:24px">
      <div style="position:absolute;inset:0;background:rgba(59,130,246,0.25);border-radius:50%;animation:dzpulse 2s infinite"></div>
      <div style="position:absolute;inset:5px;background:#3b82f6;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(59,130,246,0.7)"></div>
      <style>@keyframes dzpulse{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(2.8);opacity:0}}</style>
    </div>`,
    className: "",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function MapController({ target, zoom }: { target: [number, number] | null; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, zoom ?? 14, { duration: 1.1 });
  }, [target, zoom, map]);
  return null;
}

const TYPE_FILTERS = ["all", "attraction", "restaurant", "hotel", "guide", "car_rental", "taxi", "airbnb", "emergency"] as const;

function TypeIcon({ type, className }: { type: string; className?: string }) {
  switch (type) {
    case "attraction": return <Landmark className={className} />;
    case "restaurant": return <UtensilsCrossed className={className} />;
    case "hotel": return <Hotel className={className} />;
    case "airbnb": return <HomeIcon className={className} />;
    case "car_rental": return <Car className={className} />;
    case "taxi": return <Car className={className} />;
    case "guide": return <Compass className={className} />;
    case "emergency": return <AlertCircle className={className} />;
    default: return <MapPin className={className} />;
  }
}

const TYPE_FALLBACK: Record<string, string[]> = {
  attraction: ["https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=400&q=75","https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?w=400&q=75","https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=75"],
  restaurant: ["https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=75","https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=75"],
  hotel: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=75","https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&q=75"],
  guide: ["https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=400&q=75"],
  car_rental: ["https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&q=75"],
  taxi: ["https://images.unsplash.com/photo-1597404294360-feeeda04612e?w=400&q=75"],
  emergency: ["https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=400&q=75"],
  airbnb: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=75"],
};

function getImg(l: ApiListing): string {
  if (l.imageUrl && !l.imageUrl.startsWith("/dztour/images/")) return l.imageUrl;
  const arr = TYPE_FALLBACK[l.type] ?? TYPE_FALLBACK.attraction;
  return arr[l.id % arr.length];
}

export default function MapPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";

  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("All");
  const [selected, setSelected] = useState<ApiListing | null>(null);
  const [mapTarget, setMapTarget] = useState<[number, number] | null>(null);
  const [mapZoom, setMapZoom] = useState<number | undefined>(undefined);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [nearMe, setNearMe] = useState(false);
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    api.listings.list({ limit: 200, page: 1 }).then((r) => {
      setListings(r.data.filter((l) => l.lat && l.lng));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const getName = (l: ApiListing) =>
    lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;

  const filtered = listings.filter((l) => {
    const matchType = typeFilter === "all" || l.type === typeFilter;
    const matchCity = cityFilter === "All" || l.city === cityFilter;
    const matchNear = !nearMe || !userPos || haversine(userPos[0], userPos[1], Number(l.lat), Number(l.lng)) <= 15;
    return matchType && matchCity && matchNear;
  });

  const cities = ["All", ...Array.from(new Set(listings.map((l) => l.city))).sort()];

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserPos(coords);
        setMapTarget(coords);
        setMapZoom(13);
        setNearMe(true);
        setCityFilter("All");
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const handleSelectListing = (l: ApiListing) => {
    setSelected(l);
    setMapTarget([Number(l.lat), Number(l.lng)]);
    setMapZoom(15);
    setShowList(false);
  };

  const directionsUrl = (l: ApiListing) =>
    `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}&travelmode=driving`;

  const googleMapsUrl = (l: ApiListing) =>
    `https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}`;

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 64px)" }}>
      {/* ── Top control bar ── */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shrink-0 z-20">
        {/* Type filter row */}
        <div className="flex items-center gap-2 px-3 py-2.5 overflow-x-auto scrollbar-none">
          {TYPE_FILTERS.map((f) => {
            const cfg = f === "all" ? null : TYPE_CONFIG[f];
            const count = f === "all" ? filtered.length : filtered.filter((l) => l.type === f).length;
            return (
              <button
                key={f}
                onClick={() => setTypeFilter(f)}
                style={typeFilter === f && cfg ? { backgroundColor: cfg.color, borderColor: cfg.color } : {}}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-all shrink-0 ${
                  typeFilter === f
                    ? "text-white shadow-md"
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300"
                }`}
              >
                {cfg ? <span>{cfg.emoji}</span> : <MapPin className="w-3 h-3" />}
                <span className="capitalize">{f === "all" ? "All" : f.replace("_", " ")}</span>
                <span className={`text-[10px] font-black px-1 py-0.5 rounded-full ${typeFilter === f ? "bg-white/25" : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"}`}>{count}</span>
              </button>
            );
          })}

          {/* GPS / Near Me */}
          <div className="ms-auto flex items-center gap-2 shrink-0">
            <button
              onClick={handleLocateMe}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                nearMe
                  ? "bg-blue-500 border-blue-500 text-white shadow-md"
                  : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300"
              }`}
            >
              <Locate className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Near Me</span>
            </button>
            {nearMe && (
              <button
                onClick={() => { setNearMe(false); setUserPos(null); }}
                className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* City filter row */}
        <div className="flex items-center gap-2 px-3 pb-2 overflow-x-auto scrollbar-none">
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCityFilter(c);
                const center = CITY_CENTERS[c];
                if (center) {
                  setMapTarget(center);
                  setMapZoom(c === "All" ? 5 : 12);
                }
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-all shrink-0 ${
                cityFilter === c
                  ? "bg-amber-500 border-amber-500 text-white shadow-sm"
                  : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-amber-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main content: side panel + map ── */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Side panel — desktop only */}
        <div className="hidden lg:flex flex-col w-80 xl:w-96 bg-white dark:bg-gray-900 border-e border-gray-100 dark:border-gray-800 overflow-hidden shrink-0">
          <div className="p-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
            <span className="text-sm font-black text-gray-900 dark:text-white">{filtered.length} {t("map.title") ? "places" : "places"}</span>
            <span className="text-xs text-gray-400">{cityFilter !== "All" ? cityFilter : "Algeria"}</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <MapPin className="w-10 h-10 text-gray-300 mb-3" />
                <p className="text-sm text-gray-500 font-medium">No places found</p>
                <p className="text-xs text-gray-400 mt-1">Try changing your filters</p>
              </div>
            ) : (
              filtered.map((l) => (
                <button
                  key={l.id}
                  onClick={() => handleSelectListing(l)}
                  className={`w-full flex items-center gap-3 p-3 border-b border-gray-50 dark:border-gray-800 hover:bg-amber-50 dark:hover:bg-gray-800 transition-colors text-start ${
                    selected?.id === l.id ? "bg-amber-50 dark:bg-gray-800 border-s-2 border-s-amber-500" : ""
                  }`}
                >
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-gray-100 dark:bg-gray-700">
                    <img src={getImg(l)} alt={getName(l)} className="w-full h-full object-cover" loading="lazy" />
                    <div
                      className="absolute bottom-0 end-0 w-5 h-5 rounded-full flex items-center justify-center text-[9px] border-2 border-white dark:border-gray-800"
                      style={{ backgroundColor: TYPE_CONFIG[l.type]?.color ?? "#f59e0b" }}
                    >
                      {TYPE_CONFIG[l.type]?.emoji}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-gray-900 dark:text-white leading-tight line-clamp-1">{getName(l)}</p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{l.city}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="text-[10px] font-bold text-gray-800 dark:text-gray-200">{Number(l.rating).toFixed(1)}</span>
                      {l.priceFrom && (
                        <span className="ms-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">{Number(l.priceFrom).toLocaleString()} DZD</span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 rtl:rotate-180" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Mobile list toggle */}
        <AnimatePresence>
          {showList && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="absolute inset-x-0 bottom-0 top-16 bg-white dark:bg-gray-900 z-[1001] flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <span className="font-black text-gray-900 dark:text-white">{filtered.length} places</span>
                <button onClick={() => setShowList(false)} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <X className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => handleSelectListing(l)}
                    className="w-full flex items-center gap-3 p-4 border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-start"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                      <img src={getImg(l)} alt={getName(l)} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-black text-gray-900 dark:text-white line-clamp-1">{getName(l)}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{l.city} · {l.type.replace("_", " ")}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-bold">{Number(l.rating).toFixed(1)}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map */}
        <div className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 z-[1100] flex items-center justify-center bg-gray-100 dark:bg-gray-900">
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full" />
                <p className="text-sm text-gray-500 font-medium">Loading map…</p>
              </div>
            </div>
          )}

          <MapContainer
            center={[28.0339, 1.6596]}
            zoom={5}
            style={{ height: "100%", width: "100%" }}
            zoomControl={false}
          >
            <TileLayer attribution={TILE_ATTR} url={TILE_URL} />
            <MapController target={mapTarget} zoom={mapZoom} />

            {/* User location marker */}
            {userPos && (
              <Marker position={userPos} icon={createUserMarker()}>
                <Popup>
                  <div className="text-center p-1">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-1">
                      <Locate className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-xs font-bold text-gray-900">Your Location</p>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Place markers */}
            {filtered.map((l) => (
              <Marker
                key={l.id}
                position={[Number(l.lat), Number(l.lng)]}
                icon={createMarker(l.type, selected?.id === l.id)}
                eventHandlers={{ click: () => setSelected(l) }}
              >
                <Popup
                  maxWidth={280}
                  className="dztour-popup"
                  eventHandlers={{ remove: () => {} }}
                >
                  <div className="w-64">
                    {/* Photo */}
                    <div className="relative h-36 rounded-xl overflow-hidden mb-2 -mx-1 -mt-1 bg-gray-100">
                      <img src={getImg(l)} alt={getName(l)} className="w-full h-full object-cover" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div
                        className="absolute top-2 start-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: TYPE_CONFIG[l.type]?.color ?? "#f59e0b" }}
                      >
                        {TYPE_CONFIG[l.type]?.emoji} {l.type.replace("_", " ")}
                      </div>
                      <div className="absolute bottom-2 start-2">
                        <span className="text-white text-xs font-bold bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {l.city}
                        </span>
                      </div>
                    </div>

                    {/* Name + rating */}
                    <h4 className="font-black text-sm text-gray-900 leading-tight mb-1">{getName(l)}</h4>
                    <div className="flex items-center gap-1 mb-2">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className={`w-3 h-3 ${j < Math.round(Number(l.rating)) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-gray-800">{Number(l.rating).toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({l.reviewCount})</span>
                      {l.priceFrom && (
                        <span className="ms-auto text-xs font-black text-amber-600">{Number(l.priceFrom).toLocaleString()} DZD</span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <Link
                        href={`/place/${l.id}`}
                        className="flex flex-col items-center gap-0.5 py-2 px-1 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[10px] font-bold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Details
                      </Link>
                      <a
                        href={directionsUrl(l)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col items-center gap-0.5 py-2 px-1 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-[10px] font-bold transition-colors"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        Route
                      </a>
                      <a
                        href={googleMapsUrl(l)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col items-center gap-0.5 py-2 px-1 bg-green-500 hover:bg-green-600 text-white rounded-xl text-[10px] font-bold transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Maps
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Mobile toggle buttons */}
          <div className="absolute top-3 end-3 z-[1000] flex flex-col gap-2 lg:hidden">
            <button
              onClick={() => setShowList(true)}
              className="w-10 h-10 bg-white dark:bg-gray-800 shadow-lg rounded-xl flex items-center justify-center border border-gray-100 dark:border-gray-700"
            >
              <List className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
            <button
              onClick={handleLocateMe}
              className={`w-10 h-10 shadow-lg rounded-xl flex items-center justify-center border transition-colors ${
                nearMe
                  ? "bg-blue-500 border-blue-500 text-white"
                  : "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              <Locate className="w-5 h-5" />
            </button>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 start-3 z-[1000] bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-3 hidden lg:block">
            <p className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Legend</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
                <div key={type} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
                  <span className="text-[10px] text-gray-600 dark:text-gray-300 capitalize">{type.replace("_", " ")}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats badge */}
          <div className="absolute bottom-4 end-3 z-[1000] bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 px-3 py-2">
            <p className="text-xs font-black text-gray-900 dark:text-white">{filtered.length} places</p>
            <p className="text-[10px] text-gray-500">{cityFilter === "All" ? "Across Algeria" : cityFilter}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
