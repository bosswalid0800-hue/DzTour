import { useEffect, useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";
import {
  api, type SbPartner, type SbPartnerStats, type SbHotel,
  type SbRestaurant, type SbPlace, type SbTaxi, type SbBooking, type SbPartnerImage,
} from "@/lib/api";
import {
  LayoutDashboard, Store, CalendarDays, User, ImageIcon, TrendingUp, PlusCircle,
  CheckCircle2, AlertCircle, Clock, Upload, X, Phone, MapPin, RefreshCw,
  Globe, Star, Trash2, Crown, DollarSign, Link2,
} from "lucide-react";

type Tab = "overview" | "services" | "bookings" | "profile" | "add" | "images" | "earnings";
type ServiceType = "hotel" | "restaurant" | "place" | "taxi";

const STATUS_BADGE: Record<string, string> = {
  active:   "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  pending:  "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  rejected: "bg-red-100   text-red-700   dark:bg-red-900/30   dark:text-red-400",
  confirmed:"bg-blue-100  text-blue-700  dark:bg-blue-900/30  dark:text-blue-400",
  cancelled:"bg-gray-100  text-gray-600  dark:bg-gray-700     dark:text-gray-400",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  completed:"bg-teal-100  text-teal-700  dark:bg-teal-900/30  dark:text-teal-400",
};

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview",  label: "Overview",    icon: <LayoutDashboard size={15} /> },
  { id: "services",  label: "My Services", icon: <Store size={15} /> },
  { id: "bookings",  label: "Bookings",    icon: <CalendarDays size={15} /> },
  { id: "profile",   label: "Profile",     icon: <User size={15} /> },
  { id: "add",       label: "Add Service", icon: <PlusCircle size={15} /> },
  { id: "images",    label: "Images",      icon: <ImageIcon size={15} /> },
  { id: "earnings",  label: "Earnings",    icon: <TrendingUp size={15} /> },
];

const CATEGORIES = [
  "Hotel","Restaurant","Taxi","Tourism Guide","Car Rental",
  "Phone Shop","Handmade Products","Electronics","Cafe","Other",
];

const ALGERIAN_CITIES = [
  "Algiers","Oran","Constantine","Annaba","Blida","Batna","Sétif","Biskra","Tébessa",
  "El Oued","Skikda","Béjaïa","Tiaret","Tlemcen","Ouargla","Mostaganem","Ghardaïa",
  "Tamanrasset","Tizi Ouzou","Djanet","Other",
];

const SERVICE_FIELDS: Record<ServiceType, { key: string; label: string; placeholder: string; type?: string; required?: boolean }[]> = {
  hotel: [
    { key: "hotel_name", label: "Hotel Name",       placeholder: "El Djazair Grand Hotel", required: true },
    { key: "city",       label: "City",              placeholder: "Algiers", required: true },
    { key: "address",    label: "Address",           placeholder: "12 Rue Didouche Mourad" },
    { key: "phone",      label: "Phone",             placeholder: "+213 21 000 000" },
    { key: "whatsapp",   label: "WhatsApp",          placeholder: "+213 55 000 000" },
    { key: "stars",      label: "Stars (1–5)",       placeholder: "4", type: "number" },
    { key: "price",      label: "Price/Night (DZD)", placeholder: "8000", type: "number" },
    { key: "description",label: "Description",      placeholder: "Describe your hotel…" },
  ],
  restaurant: [
    { key: "name",       label: "Restaurant Name",  placeholder: "Restaurant El Bahdja", required: true },
    { key: "city",       label: "City",             placeholder: "Algiers", required: true },
    { key: "address",    label: "Address",          placeholder: "Rue Ben M'hidi" },
    { key: "phone",      label: "Phone",            placeholder: "+213 21 000 000" },
    { key: "whatsapp",   label: "WhatsApp",         placeholder: "+213 55 000 000" },
    { key: "type",       label: "Cuisine Type",     placeholder: "Traditional Algerian" },
    { key: "description",label: "Description",     placeholder: "Describe your restaurant…" },
  ],
  place: [
    { key: "name",       label: "Place Name",       placeholder: "Timgad Roman Ruins", required: true },
    { key: "city",       label: "City",             placeholder: "Batna", required: true },
    { key: "category",   label: "Category",         placeholder: "Archaeological, Nature…" },
    { key: "latitude",   label: "GPS Latitude",     placeholder: "35.484", type: "number" },
    { key: "longitude",  label: "GPS Longitude",    placeholder: "6.467", type: "number" },
    { key: "phone",      label: "Phone",            placeholder: "+213 21 000 000" },
    { key: "description",label: "Description",     placeholder: "Describe this attraction…" },
  ],
  taxi: [
    { key: "driver_name",label: "Driver Name",      placeholder: "Ahmed Benali", required: true },
    { key: "phone",      label: "Phone",            placeholder: "+213 55 000 000", required: true },
    { key: "whatsapp",   label: "WhatsApp",         placeholder: "+213 55 000 000" },
    { key: "city",       label: "City",             placeholder: "Algiers", required: true },
    { key: "car_type",   label: "Car Type",         placeholder: "Renault Logan" },
  ],
};

const INPUT = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all text-sm";
const LABEL = "block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5";

export default function PartnerDashboard() {
  const { user, token } = useApp();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("overview");

  // Data state
  const [partner, setPartner] = useState<SbPartner | null>(null);
  const [stats, setStats] = useState<SbPartnerStats | null>(null);
  const [services, setServices] = useState<{ hotels: SbHotel[]; restaurants: SbRestaurant[]; places: SbPlace[]; taxis: SbTaxi[] } | null>(null);
  const [bookings, setBookings] = useState<SbBooking[]>([]);
  const [partnerImages, setPartnerImages] = useState<SbPartnerImage[]>([]);
  const [partnerLoading, setPartnerLoading] = useState(true);

  // Profile edit state
  const [profileForm, setProfileForm] = useState<Record<string, string>>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Add service state
  const [serviceType, setServiceType] = useState<ServiceType>("hotel");
  const [serviceForm, setServiceForm] = useState<Record<string, string>>({});
  const [serviceImg, setServiceImg] = useState<File | null>(null);
  const [serviceImgPreview, setServiceImgPreview] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadedImgUrl, setUploadedImgUrl] = useState("");
  const [submittingService, setSubmittingService] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [serviceSuccess, setServiceSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Gallery images state
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);
  const [settingLogoId, setSettingLogoId] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Auth guard
  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    if (user && user.role === "user") { navigate("/"); return; }
  }, [token, user]);

  const loadData = useCallback(async () => {
    if (!token || !user || user.role === "user") return;
    setPartnerLoading(true);
    try {
      const [p, s, svcs, bks, imgs] = await Promise.allSettled([
        api.sb.partners.me(),
        api.sb.partners.stats(),
        api.sb.partners.services(),
        api.sb.partners.bookings(),
        api.sb.partnerImages.list(),
      ]);
      if (p.status === "fulfilled") {
        const partner = p.value;
        setPartner(partner);
        setProfileForm({
          business_name: partner.business_name ?? "",
          category:      partner.category ?? "",
          phone:         partner.phone ?? "",
          whatsapp:      partner.whatsapp ?? "",
          email:         partner.email ?? "",
          city:          partner.city ?? "",
          address:       partner.address ?? "",
          description:   partner.description ?? "",
          website:       partner.website ?? "",
          social_media:  partner.social_media ?? "",
          working_hours: partner.working_hours ?? "",
          price_range:   partner.price_range ?? "",
          maps_url:      partner.maps_url ?? "",
        });
      }
      if (s.status    === "fulfilled") setStats(s.value);
      if (svcs.status === "fulfilled") setServices(svcs.value);
      if (bks.status  === "fulfilled") setBookings(bks.value);
      if (imgs.status === "fulfilled") setPartnerImages(imgs.value);
    } finally {
      setPartnerLoading(false);
    }
  }, [token, user]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Profile save ──────────────────────────────────────────
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError("");
    try {
      const updated = await api.sb.partners.update(profileForm);
      setPartner(updated);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 4000);
    } catch (err: any) {
      setProfileError(err.message || "Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    try {
      const result = await api.sb.partnerImages.upload(file, "Logo", true);
      setPartner((p) => p ? { ...p, logo: result.url } : p);
      setProfileForm((f) => ({ ...f, logo: result.url }));
      setPartnerImages((prev) => [result, ...prev.map((img) => ({ ...img, is_logo: false }))]);
    } catch { /* silent */ } finally {
      setUploadingLogo(false);
    }
  };

  // ── Gallery image upload ──────────────────────────────────
  const handleGalleryUpload = async (files: FileList) => {
    setUploadingGallery(true);
    setImageError("");
    const uploaded: SbPartnerImage[] = [];
    for (const file of Array.from(files)) {
      try {
        const result = await api.sb.partnerImages.upload(file);
        uploaded.push(result);
      } catch (err: any) {
        setImageError(`Failed to upload ${file.name}: ${err.message}`);
      }
    }
    if (uploaded.length) setPartnerImages((prev) => [...uploaded, ...prev]);
    setUploadingGallery(false);
  };

  const handleDeleteImage = async (img: SbPartnerImage) => {
    setDeletingImageId(img.id);
    try {
      await api.sb.partnerImages.delete(img.id);
      setPartnerImages((prev) => prev.filter((i) => i.id !== img.id));
      if (img.is_logo) setPartner((p) => p ? { ...p, logo: null } : p);
    } catch (err: any) {
      setImageError(err.message || "Failed to delete image");
    } finally {
      setDeletingImageId(null);
    }
  };

  const handleSetLogo = async (img: SbPartnerImage) => {
    setSettingLogoId(img.id);
    try {
      await api.sb.partnerImages.setLogo(img.id);
      setPartnerImages((prev) => prev.map((i) => ({ ...i, is_logo: i.id === img.id })));
      setPartner((p) => p ? { ...p, logo: img.url } : p);
    } catch (err: any) {
      setImageError(err.message || "Failed to set as logo");
    } finally {
      setSettingLogoId(null);
    }
  };

  // ── Service submission ────────────────────────────────────
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingService(true);
    setServiceError("");
    try {
      const payload = { ...serviceForm };
      if (uploadedImgUrl) payload.image_url = uploadedImgUrl;
      if (serviceType === "hotel") await api.sb.hotels.create(payload);
      else if (serviceType === "restaurant") await api.sb.restaurants.create(payload);
      else if (serviceType === "place") await api.sb.places.create(payload);
      else await api.sb.taxis.create(payload);
      setServiceSuccess(true);
      setServiceForm({});
      setServiceImg(null);
      setServiceImgPreview("");
      setUploadedImgUrl("");
      await loadData();
      setTimeout(() => { setServiceSuccess(false); setTab("services"); }, 2000);
    } catch (err: any) {
      setServiceError(err.message || "Failed to submit service");
    } finally {
      setSubmittingService(false);
    }
  };

  const handleImgUpload = async () => {
    if (!serviceImg) return;
    setUploadingImg(true);
    try {
      const r = await api.sb.upload(serviceImg, serviceType + "s");
      setUploadedImgUrl(r.url);
    } catch { setServiceError("Image upload failed"); } finally { setUploadingImg(false); }
  };

  if (partnerLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full" />
          <p className="text-sm text-gray-400 font-semibold">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  const totalServiceCount = (services?.hotels.length ?? 0) + (services?.restaurants.length ?? 0) +
    (services?.places.length ?? 0) + (services?.taxis.length ?? 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
      {/* ── Header ── */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              {partner?.logo ? (
                <img src={partner.logo} alt="Logo" className="w-13 h-13 w-12 h-12 rounded-2xl object-cover border-2 border-amber-200" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                  {user.name[0].toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{partner?.business_name || user.name}</h1>
                {partner && (
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${STATUS_BADGE[partner.status]}`}>
                    {partner.status.charAt(0).toUpperCase() + partner.status.slice(1)}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {partner?.category}{partner?.city ? ` • ${partner.city}` : ""}
              </p>
            </div>
          </div>
          <button onClick={loadData} className="p-2 text-gray-400 hover:text-amber-500 transition-colors rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800" title="Refresh">
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* ── Status notices ── */}
      {partner?.status === "pending" && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-3 text-amber-700 dark:text-amber-400 text-sm">
            <Clock size={15} className="flex-shrink-0" />
            <span><strong>Pending approval</strong> — our team will review your profile within 24–48 hours. You can add services now and they'll go live once approved.</span>
          </div>
        </div>
      )}
      {partner?.status === "rejected" && (
        <div className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-3 text-red-700 dark:text-red-400 text-sm">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span><strong>Profile rejected</strong>{partner.rejection_reason ? ` — ${partner.rejection_reason}` : ""}. Update your profile and contact support.</span>
          </div>
        </div>
      )}
      {!partner && !partnerLoading && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-3 text-blue-700 dark:text-blue-400 text-sm">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span>No partner profile found. <button onClick={() => setTab("profile")} className="font-bold underline">Set up your profile</button> to start listing services.</span>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* ── Tabs ── */}
        <div className="flex gap-1 mb-6 bg-white dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
                tab === t.id ? "bg-amber-500 text-white shadow-md" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">

          {/* ────────── OVERVIEW ────────── */}
          {tab === "overview" && (
            <motion.div key="overview" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* KPI cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "My Services",   value: stats?.totalServices ?? totalServiceCount,        icon: "🏪", color: "from-amber-400 to-orange-500" },
                  { label: "Bookings",      value: stats?.totalBookings ?? bookings.length,           icon: "📋", color: "from-blue-400 to-indigo-500" },
                  { label: "Total Earned",  value: `${(stats?.earnings ?? 0).toLocaleString()} DZD`,  icon: "💰", color: "from-emerald-400 to-teal-500" },
                  { label: "Photos",        value: partnerImages.length,                              icon: "🖼️", color: "from-purple-400 to-pink-500" },
                ].map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                    className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white`}>
                    <div className="text-3xl mb-2">{s.icon}</div>
                    <div className="text-2xl font-extrabold">{s.value}</div>
                    <div className="text-white/75 text-sm mt-0.5">{s.label}</div>
                  </motion.div>
                ))}
              </div>

              {/* Business info snapshot */}
              {partner && (
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5 mb-4">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Star size={16} className="text-amber-500" /> Business Info
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    {partner.phone && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Phone size={13} className="text-amber-500" />{partner.phone}</div>}
                    {partner.city  && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><MapPin size={13} className="text-amber-500" />{partner.city}{partner.address ? `, ${partner.address}` : ""}</div>}
                    {partner.working_hours && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Clock size={13} className="text-amber-500" />{partner.working_hours}</div>}
                    {partner.price_range   && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><DollarSign size={13} className="text-amber-500" />{partner.price_range}</div>}
                    {(partner.website || partner.social_media) && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 sm:col-span-2">
                        <Globe size={13} className="text-amber-500" />
                        <a href={partner.website || partner.social_media || ""} target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:underline truncate">
                          {partner.website || partner.social_media}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-5">
                  <h3 className="font-bold text-amber-800 dark:text-amber-300 mb-2">🎯 Quick Start</h3>
                  <ul className="space-y-1.5 text-sm text-amber-700 dark:text-amber-400">
                    <li>• Complete your <button onClick={() => setTab("profile")} className="underline font-semibold">business profile</button></li>
                    <li>• <button onClick={() => setTab("add")} className="underline font-semibold">Add your first service</button></li>
                    <li>• Upload photos in the <button onClick={() => setTab("images")} className="underline font-semibold">Images tab</button></li>
                    <li>• Track bookings in <button onClick={() => setTab("bookings")} className="underline font-semibold">Bookings</button></li>
                  </ul>
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-3">📊 Service Breakdown</h3>
                  {[
                    { label: "Hotels",      count: services?.hotels.length ?? 0,       active: services?.hotels.filter(h => h.status === "active").length ?? 0 },
                    { label: "Restaurants", count: services?.restaurants.length ?? 0,  active: services?.restaurants.filter(r => (r as any).status === "active").length ?? 0 },
                    { label: "Attractions", count: services?.places.length ?? 0,       active: services?.places.filter(p => p.status === "active").length ?? 0 },
                    { label: "Taxis",       count: services?.taxis.length ?? 0,        active: 0 },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-700 last:border-0">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{row.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-green-600 dark:text-green-400 font-semibold">{row.active} live</span>
                        <span className="text-xs text-gray-400">{row.count} total</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ────────── MY SERVICES ────────── */}
          {tab === "services" && (
            <motion.div key="services" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">My Services ({totalServiceCount})</h2>
                <button onClick={() => setTab("add")}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold transition-all">
                  <PlusCircle size={15} /> Add New
                </button>
              </div>

              {[
                { label: "Hotels",      items: services?.hotels ?? [],       renderTitle: (h: any) => h.hotel_name, icon: "🏨" },
                { label: "Restaurants", items: services?.restaurants ?? [],  renderTitle: (r: any) => r.name,       icon: "🍽️" },
                { label: "Attractions", items: services?.places ?? [],       renderTitle: (p: any) => p.name,       icon: "🏛️" },
                { label: "Taxis",       items: services?.taxis ?? [],        renderTitle: (t: any) => t.driver_name,icon: "🚕" },
              ].filter(g => g.items.length > 0).map((group) => (
                <div key={group.label} className="mb-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{group.label}</h3>
                  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden divide-y divide-gray-50 dark:divide-gray-700">
                    {group.items.map((item: any) => (
                      <div key={item.id} className="p-4 flex items-center gap-3">
                        {item.image_url ? (
                          <img src={item.image_url} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 text-xl">{group.icon}</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">{group.renderTitle(item)}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                            {item.city && <><MapPin size={10} /> {item.city}</>}
                            {item.phone && <><Phone size={10} /> {item.phone}</>}
                          </div>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${STATUS_BADGE[item.status ?? "pending"]}`}>
                          {item.status ?? "pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {totalServiceCount === 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-16 text-center">
                  <p className="text-4xl mb-3">🏪</p>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No services added yet</p>
                  <button onClick={() => setTab("add")}
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold transition-all">
                    Add Your First Service
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* ────────── BOOKINGS ────────── */}
          {tab === "bookings" && (
            <motion.div key="bookings" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Incoming Bookings ({bookings.length})</h2>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                {bookings.length === 0 ? (
                  <div className="p-16 text-center text-gray-400">
                    <p className="text-4xl mb-3">📋</p>
                    <p>No bookings yet</p>
                    <p className="text-sm mt-1 text-gray-400">Bookings will appear here once customers reserve your services</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50 dark:divide-gray-700">
                    {bookings.map((b) => (
                      <div key={b.id} className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white">{b.place_name || b.place_type}</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500 mt-0.5">
                              {b.guest_name  && <span>👤 {b.guest_name}</span>}
                              {b.guest_phone && <span><Phone size={10} className="inline" /> {b.guest_phone}</span>}
                              {b.check_in    && <span>📅 {b.check_in} → {b.check_out}</span>}
                              <span>👥 {b.guests} guest{b.guests > 1 ? "s" : ""}</span>
                            </div>
                            {b.notes && <p className="text-xs text-gray-400 mt-1 italic">"{b.notes}"</p>}
                          </div>
                          <div className="text-right flex-shrink-0">
                            {b.total_price && <p className="font-bold text-amber-600 dark:text-amber-400">{b.total_price.toLocaleString()} DZD</p>}
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[b.status]}`}>{b.status}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ────────── PROFILE ────────── */}
          {tab === "profile" && (
            <motion.div key="profile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Business Profile</h2>

                {profileSuccess && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-2 text-green-700 dark:text-green-400 text-sm font-semibold">
                    <CheckCircle2 size={16} /> Profile saved successfully!
                  </motion.div>
                )}

                {/* Logo */}
                <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                  <div className="relative">
                    {partner?.logo ? (
                      <img src={partner.logo} alt="Logo" className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-200" />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-2xl">
                        {user.name[0].toUpperCase()}
                      </div>
                    )}
                    {uploadingLogo && (
                      <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  <div>
                    <input ref={logoInputRef} type="file" accept="image/*" className="hidden"
                      onChange={(e) => { if (e.target.files?.[0]) handleLogoUpload(e.target.files[0]); }} />
                    <button onClick={() => logoInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl text-sm font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-100 transition-all">
                      <Upload size={14} /> {partner?.logo ? "Change Logo" : "Upload Logo"}
                    </button>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP • Max 10MB</p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {/* Section: Identity */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={LABEL}>Business Name *</label>
                      <input value={profileForm.business_name || ""} onChange={(e) => setProfileForm((f) => ({ ...f, business_name: e.target.value }))}
                        required className={INPUT} placeholder="Your Business Name" />
                    </div>
                    <div>
                      <label className={LABEL}>Category</label>
                      <select value={profileForm.category || ""} onChange={(e) => setProfileForm((f) => ({ ...f, category: e.target.value }))}
                        className={INPUT}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={LABEL}>City</label>
                      <select value={profileForm.city || ""} onChange={(e) => setProfileForm((f) => ({ ...f, city: e.target.value }))}
                        className={INPUT}>
                        <option value="">Select city…</option>
                        {ALGERIAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Section: Contact */}
                  <div className="pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-gray-400">Contact</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={LABEL}><Phone size={12} className="inline mr-1" />Phone</label>
                      <input value={profileForm.phone || ""} onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+213 55 000 0000" className={INPUT} />
                    </div>
                    <div>
                      <label className={LABEL}>WhatsApp</label>
                      <input value={profileForm.whatsapp || ""} onChange={(e) => setProfileForm((f) => ({ ...f, whatsapp: e.target.value }))}
                        placeholder="+213 55 000 0000" className={INPUT} />
                    </div>
                    <div>
                      <label className={LABEL}>Business Email</label>
                      <input type="email" value={profileForm.email || ""} onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="business@example.com" className={INPUT} />
                    </div>
                    <div>
                      <label className={LABEL}>Address</label>
                      <input value={profileForm.address || ""} onChange={(e) => setProfileForm((f) => ({ ...f, address: e.target.value }))}
                        placeholder="Street address" className={INPUT} />
                    </div>
                  </div>

                  {/* Section: Online Presence */}
                  <div className="pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-gray-400">Online Presence</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={LABEL}><Globe size={12} className="inline mr-1" />Website</label>
                      <input value={profileForm.website || ""} onChange={(e) => setProfileForm((f) => ({ ...f, website: e.target.value }))}
                        placeholder="https://yourwebsite.com" className={INPUT} />
                    </div>
                    <div>
                      <label className={LABEL}><Link2 size={12} className="inline mr-1" />Social Media</label>
                      <input value={profileForm.social_media || ""} onChange={(e) => setProfileForm((f) => ({ ...f, social_media: e.target.value }))}
                        placeholder="@instagram or facebook.com/page" className={INPUT} />
                    </div>
                    <div>
                      <label className={LABEL}><MapPin size={12} className="inline mr-1" />Google Maps URL</label>
                      <input value={profileForm.maps_url || ""} onChange={(e) => setProfileForm((f) => ({ ...f, maps_url: e.target.value }))}
                        placeholder="https://maps.google.com/…" className={INPUT} />
                    </div>
                  </div>

                  {/* Section: Business Details */}
                  <div className="pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-gray-400">Business Details</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={LABEL}><Clock size={12} className="inline mr-1" />Working Hours</label>
                      <input value={profileForm.working_hours || ""} onChange={(e) => setProfileForm((f) => ({ ...f, working_hours: e.target.value }))}
                        placeholder="Mon–Fri 8:00–20:00, Sat 9:00–18:00" className={INPUT} />
                    </div>
                    <div>
                      <label className={LABEL}><DollarSign size={12} className="inline mr-1" />Price Range</label>
                      <input value={profileForm.price_range || ""} onChange={(e) => setProfileForm((f) => ({ ...f, price_range: e.target.value }))}
                        placeholder="e.g. 2,000 – 15,000 DZD" className={INPUT} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={LABEL}>Description</label>
                      <textarea value={profileForm.description || ""} onChange={(e) => setProfileForm((f) => ({ ...f, description: e.target.value }))}
                        rows={4} placeholder="Tell customers about your business…"
                        className={INPUT + " resize-none"} />
                    </div>
                  </div>

                  {profileError && (
                    <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-800">
                      ⚠️ {profileError}
                    </p>
                  )}

                  <button type="submit" disabled={savingProfile}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                    {savingProfile ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</> : "Save Profile"}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* ────────── ADD SERVICE ────────── */}
          {tab === "add" && (
            <motion.div key="add" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Add a Service</h2>
                <p className="text-sm text-gray-500 mb-5">Submit your service for admin review. It goes live within 48 hours.</p>

                {serviceSuccess && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                    className="mb-5 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3 text-green-700 dark:text-green-400 text-sm font-semibold">
                    <CheckCircle2 size={18} /> Service submitted for review! Redirecting…
                  </motion.div>
                )}

                {/* Type selector */}
                <div className="flex gap-2 mb-6 flex-wrap">
                  {(["hotel", "restaurant", "place", "taxi"] as ServiceType[]).map((t) => (
                    <button key={t} onClick={() => { setServiceType(t); setServiceForm({}); setUploadedImgUrl(""); setServiceImgPreview(""); setServiceImg(null); }}
                      className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border-2 ${
                        serviceType === t ? "bg-amber-500 text-white border-amber-500 shadow-md" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-amber-300"
                      }`}>
                      {t === "hotel" ? "🏨" : t === "restaurant" ? "🍽️" : t === "place" ? "🏛️" : "🚕"}{" "}
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleServiceSubmit} className="space-y-4">
                  {/* Image upload */}
                  {serviceType !== "taxi" && (
                    <div>
                      <label className={LABEL}>Photo</label>
                      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                        onChange={(e) => { if (e.target.files?.[0]) { setServiceImg(e.target.files[0]); setServiceImgPreview(URL.createObjectURL(e.target.files[0])); setUploadedImgUrl(""); } }} />
                      {serviceImgPreview ? (
                        <div className="relative w-full h-40 rounded-2xl overflow-hidden border-2 border-amber-300">
                          <img src={serviceImgPreview} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3">
                            {!uploadedImgUrl && (
                              <button type="button" onClick={handleImgUpload} disabled={uploadingImg}
                                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold disabled:opacity-70">
                                {uploadingImg ? "Uploading…" : "⬆️ Upload Photo"}
                              </button>
                            )}
                            {uploadedImgUrl && <span className="flex items-center gap-2 bg-green-500 text-white px-3 py-2 rounded-xl text-sm font-bold"><CheckCircle2 size={14} /> Uploaded!</span>}
                            <button type="button" onClick={() => { setServiceImg(null); setServiceImgPreview(""); setUploadedImgUrl(""); }}
                              className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-xl"><X size={16} /></button>
                          </div>
                        </div>
                      ) : (
                        <button type="button" onClick={() => fileInputRef.current?.click()}
                          className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-amber-400 hover:text-amber-500 transition-all">
                          <Upload size={24} /><span className="text-sm font-semibold">Click to upload a photo</span>
                          <span className="text-xs">JPG, PNG, WebP • Max 10MB</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SERVICE_FIELDS[serviceType].map((f) => (
                      <div key={f.key} className={f.key === "description" ? "sm:col-span-2" : ""}>
                        <label className={LABEL}>
                          {f.label} {f.required && <span className="text-red-500">*</span>}
                        </label>
                        {f.key === "description" ? (
                          <textarea value={serviceForm[f.key] || ""} onChange={(e) => setServiceForm((form) => ({ ...form, [f.key]: e.target.value }))}
                            placeholder={f.placeholder} rows={3} required={f.required}
                            className={INPUT + " resize-none"} />
                        ) : (
                          <input type={f.type || "text"} value={serviceForm[f.key] || ""} onChange={(e) => setServiceForm((form) => ({ ...form, [f.key]: e.target.value }))}
                            placeholder={f.placeholder} required={f.required} className={INPUT} />
                        )}
                      </div>
                    ))}
                  </div>

                  {serviceError && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-800">⚠️ {serviceError}</p>}
                  <button type="submit" disabled={submittingService}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                    {submittingService ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Submitting…</> : "Submit for Review →"}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* ────────── IMAGES ────────── */}
          {tab === "images" && (
            <motion.div key="images" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Business Images</h2>
                    <p className="text-sm text-gray-500">{partnerImages.length} photo{partnerImages.length !== 1 ? "s" : ""} uploaded</p>
                  </div>
                  <button onClick={() => galleryInputRef.current?.click()} disabled={uploadingGallery}
                    className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl text-sm font-bold transition-all">
                    <Upload size={15} /> {uploadingGallery ? "Uploading…" : "Upload Photos"}
                  </button>
                  <input ref={galleryInputRef} type="file" accept="image/*" multiple className="hidden"
                    onChange={(e) => { if (e.target.files?.length) handleGalleryUpload(e.target.files); }} />
                </div>

                {imageError && (
                  <div className="my-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                    <AlertCircle size={14} /> {imageError}
                    <button onClick={() => setImageError("")} className="ml-auto"><X size={14} /></button>
                  </div>
                )}

                {/* Legend */}
                <div className="flex items-center gap-4 text-xs text-gray-400 mb-4 mt-3">
                  <div className="flex items-center gap-1"><Crown size={12} className="text-amber-500" /> = Current logo</div>
                  <div className="flex items-center gap-1"><Star size={12} className="text-blue-400" /> = Set as logo</div>
                  <div className="flex items-center gap-1"><Trash2 size={12} className="text-red-400" /> = Delete</div>
                </div>

                {partnerImages.length === 0 ? (
                  <button onClick={() => galleryInputRef.current?.click()}
                    className="w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl flex flex-col items-center justify-center gap-3 text-gray-400 hover:border-amber-400 hover:text-amber-500 transition-all">
                    <ImageIcon size={32} />
                    <p className="font-semibold">Click to upload photos</p>
                    <p className="text-sm">JPG, PNG, WebP • Multiple files supported • Max 10MB each</p>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {partnerImages.map((img) => (
                      <div key={img.id} className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                        <img src={img.url} alt={img.caption || "Business photo"} className="w-full h-full object-cover" />
                        {img.is_logo && (
                          <div className="absolute top-2 left-2 bg-amber-500 text-white rounded-full px-2 py-0.5 text-xs font-bold flex items-center gap-1">
                            <Crown size={10} /> Logo
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          {!img.is_logo && (
                            <button
                              onClick={() => handleSetLogo(img)}
                              disabled={settingLogoId === img.id}
                              className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all disabled:opacity-60"
                              title="Set as logo">
                              {settingLogoId === img.id
                                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                : <Star size={15} />
                              }
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteImage(img)}
                            disabled={deletingImageId === img.id}
                            className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all disabled:opacity-60"
                            title="Delete">
                            {deletingImageId === img.id
                              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              : <Trash2 size={15} />
                            }
                          </button>
                        </div>
                      </div>
                    ))}
                    {/* Add more tile */}
                    <button onClick={() => galleryInputRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 transition-all">
                      <Upload size={24} /><span className="text-xs mt-1 font-semibold">Add more</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ────────── EARNINGS ────────── */}
          {tab === "earnings" && (
            <motion.div key="earnings" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                  { label: "Total Earnings",    value: `${(stats?.earnings ?? 0).toLocaleString()} DZD`,   icon: <DollarSign size={20} />, color: "from-emerald-400 to-teal-500" },
                  { label: "Confirmed Bookings", value: stats?.confirmedBookings ?? 0,                      icon: <CheckCircle2 size={20} />, color: "from-blue-400 to-indigo-500" },
                  { label: "Pending Revenue",   value: `${bookings.filter(b => b.status === "pending").reduce((s, b) => s + (b.total_price ?? 0), 0).toLocaleString()} DZD`, icon: <Clock size={20} />, color: "from-amber-400 to-orange-500" },
                ].map((card) => (
                  <div key={card.label} className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 text-white`}>
                    <div className="mb-3 opacity-80">{card.icon}</div>
                    <p className="text-2xl font-extrabold">{card.value}</p>
                    <p className="text-white/75 text-sm mt-0.5">{card.label}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <TrendingUp size={18} className="text-amber-500" /> Booking Revenue
                </h3>
                {bookings.filter(b => b.total_price && b.total_price > 0).length === 0 ? (
                  <div className="py-12 text-center text-gray-400">
                    <p className="text-4xl mb-3">💰</p>
                    <p>No revenue data yet</p>
                    <p className="text-sm mt-1">Revenue appears once customers book your services</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bookings.filter(b => b.total_price && b.total_price > 0).map((b) => (
                      <div key={b.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 dark:border-gray-700 last:border-0">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{b.place_name || b.place_type}</p>
                          <p className="text-xs text-gray-500">{b.guest_name} • {b.check_in || "No date"}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-600 dark:text-emerald-400">{(b.total_price ?? 0).toLocaleString()} DZD</p>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[b.status]}`}>{b.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
