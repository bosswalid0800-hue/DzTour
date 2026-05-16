import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { api, type ApiListing, type ApiBooking } from "@/lib/api";
import { Upload, X, CheckCircle2 } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  inactive: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  rejected: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
};

type Tab = "overview" | "listings" | "bookings" | "add" | "services";
type ServiceType = "hotel" | "restaurant" | "place" | "taxi";

export default function PartnerDashboard() {
  const { user, token } = useApp();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<any>(null);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [loading, setLoading] = useState(true);

  // Classic add form
  const [addForm, setAddForm] = useState({
    type: "hotel", nameEn: "", nameFr: "", nameAr: "",
    city: "", addressEn: "", lat: "", lng: "",
    priceFrom: "", phone: "", imageUrl: "", descEn: "",
  });
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [addSuccess, setAddSuccess] = useState(false);

  // Supabase services form
  const [serviceType, setServiceType] = useState<ServiceType>("hotel");
  const [serviceForm, setServiceForm] = useState<Record<string, string>>({});
  const [serviceImg, setServiceImg] = useState<File | null>(null);
  const [serviceImgPreview, setServiceImgPreview] = useState<string>("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadedImgUrl, setUploadedImgUrl] = useState("");
  const [submittingService, setSubmittingService] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [serviceSuccess, setServiceSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    if (user && user.role === "user") { navigate("/"); return; }
  }, [token, user]);

  useEffect(() => {
    if (!token || !user || user.role === "user") return;
    Promise.all([
      api.partner.stats(),
      api.partner.listings(),
      api.partner.bookings(),
    ]).then(([s, l, b]) => {
      setStats(s);
      setListings(l);
      setBookings(b);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token, user]);

  const handleAddListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setAddError("");
    try {
      const payload: Record<string, unknown> = {
        type: addForm.type,
        nameEn: addForm.nameEn,
        nameFr: addForm.nameFr || addForm.nameEn,
        nameAr: addForm.nameAr || addForm.nameEn,
        city: addForm.city,
        addressEn: addForm.addressEn,
        lat: parseFloat(addForm.lat) || 36.7,
        lng: parseFloat(addForm.lng) || 3.05,
        descEn: addForm.descEn,
        phone: addForm.phone,
        imageUrl: addForm.imageUrl,
      };
      if (addForm.priceFrom) payload.priceFrom = parseFloat(addForm.priceFrom);
      await api.listings.create(payload);
      setAddSuccess(true);
      setAddForm({ type: "hotel", nameEn: "", nameFr: "", nameAr: "", city: "", addressEn: "", lat: "", lng: "", priceFrom: "", phone: "", imageUrl: "", descEn: "" });
      const [newListings] = await Promise.all([api.partner.listings()]);
      setListings(newListings);
      setTab("listings");
    } catch (err: any) {
      setAddError(err.message || "Failed to create listing");
    } finally {
      setAdding(false);
    }
  };

  const handleImageSelect = (file: File) => {
    setServiceImg(file);
    setServiceImgPreview(URL.createObjectURL(file));
    setUploadedImgUrl("");
  };

  const handleImageUpload = async () => {
    if (!serviceImg) return;
    setUploadingImg(true);
    try {
      const result = await api.sb.upload(serviceImg, serviceType + "s");
      setUploadedImgUrl(result.url);
    } catch (err: any) {
      setServiceError("Image upload failed: " + err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const SERVICE_FIELDS: Record<ServiceType, { key: string; label: string; placeholder: string; type?: string; required?: boolean }[]> = {
    hotel: [
      { key: "hotel_name", label: "Hotel Name", placeholder: "El Djazair Grand Hotel", required: true },
      { key: "city", label: "City", placeholder: "Algiers", required: true },
      { key: "address", label: "Address", placeholder: "12 Rue Didouche Mourad" },
      { key: "phone", label: "Phone", placeholder: "+213 21 000 000" },
      { key: "stars", label: "Stars (1-5)", placeholder: "4", type: "number" },
      { key: "price", label: "Price per Night (DZD)", placeholder: "8000", type: "number" },
      { key: "description", label: "Description", placeholder: "Describe your hotel..." },
    ],
    restaurant: [
      { key: "name", label: "Restaurant Name", placeholder: "Restaurant El Bahdja", required: true },
      { key: "city", label: "City", placeholder: "Algiers", required: true },
      { key: "address", label: "Address", placeholder: "Rue Ben M'hidi" },
      { key: "phone", label: "Phone", placeholder: "+213 21 000 000" },
      { key: "type", label: "Cuisine Type", placeholder: "Traditional Algerian" },
      { key: "description", label: "Description", placeholder: "Describe your restaurant..." },
    ],
    place: [
      { key: "name", label: "Place Name", placeholder: "Timgad Roman Ruins", required: true },
      { key: "city", label: "City", placeholder: "Batna", required: true },
      { key: "category", label: "Category", placeholder: "Archaeological, Nature, etc." },
      { key: "latitude", label: "Latitude (GPS)", placeholder: "35.484", type: "number" },
      { key: "longitude", label: "Longitude (GPS)", placeholder: "6.467", type: "number" },
      { key: "description", label: "Description", placeholder: "Describe this attraction..." },
    ],
    taxi: [
      { key: "driver_name", label: "Driver Name", placeholder: "Ahmed Benali", required: true },
      { key: "phone", label: "Phone Number", placeholder: "+213 55 000 000", required: true },
      { key: "city", label: "City", placeholder: "Algiers", required: true },
      { key: "car_type", label: "Car Type", placeholder: "Renault Logan" },
    ],
  };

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
      setTimeout(() => setServiceSuccess(false), 5000);
    } catch (err: any) {
      setServiceError(err.message || "Failed to submit service");
    } finally {
      setSubmittingService(false);
    }
  };

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full" />
    </div>
  );

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "listings", label: "My Listings", icon: "📍" },
    { id: "bookings", label: "Bookings", icon: "📋" },
    { id: "services", label: "Add Service", icon: "🌟" },
    { id: "add", label: "Add Listing", icon: "➕" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-8 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full mb-2 inline-block">Partner Dashboard</span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Welcome, {user.name}</h1>
        </div>

        <div className="flex gap-2 mb-8 bg-white dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 w-fit flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t.id ? "bg-amber-500 text-white shadow-md" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "My Listings", value: stats?.totalListings ?? 0, icon: "📍", color: "from-amber-400 to-orange-500" },
                { label: "Total Bookings", value: stats?.totalBookings ?? 0, icon: "📋", color: "from-blue-400 to-indigo-500" },
                { label: "Revenue (DZD)", value: (stats?.revenue ?? 0).toLocaleString(), icon: "💰", color: "from-emerald-400 to-teal-500" },
                { label: "Pending", value: stats?.pendingBookings ?? 0, icon: "⏳", color: "from-purple-400 to-pink-500" },
              ].map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white`}>
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className="text-2xl font-extrabold">{s.value}</div>
                  <div className="text-white/75 text-sm mt-0.5">{s.label}</div>
                </motion.div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-5">
                <h3 className="font-bold text-amber-800 dark:text-amber-300 mb-2">🎯 Getting Started</h3>
                <ul className="space-y-1.5 text-sm text-amber-700 dark:text-amber-400">
                  <li>• Use "Add Service" to list on Supabase (recommended)</li>
                  <li>• Use "Add Listing" for the legacy listing system</li>
                  <li>• Listings are reviewed by admin before going live</li>
                  <li>• Track bookings and revenue from this dashboard</li>
                </ul>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-5">
                <h3 className="font-bold text-blue-800 dark:text-blue-300 mb-3">🚀 Quick Actions</h3>
                <div className="space-y-2">
                  <button onClick={() => setTab("services")} className="w-full text-start px-4 py-2.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl text-sm font-semibold text-gray-900 dark:text-white border border-gray-100 dark:border-gray-600 transition-all flex items-center gap-2">
                    🏨 Add a Hotel / Restaurant / Place
                  </button>
                  <button onClick={() => setTab("add")} className="w-full text-start px-4 py-2.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl text-sm font-semibold text-gray-900 dark:text-white border border-gray-100 dark:border-gray-600 transition-all flex items-center gap-2">
                    ➕ Add a Classic Listing
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Listings */}
        {tab === "listings" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">My Listings ({listings.length})</h3>
              <button onClick={() => setTab("services")} className="text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline">+ Add New</button>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {listings.map((l) => (
                <div key={l.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{l.nameEn}</p>
                    <p className="text-xs text-gray-500">{l.type} • {l.city} • ⭐ {l.rating.toFixed(1)} ({l.reviewCount})</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[l.status]}`}>{l.status}</span>
                </div>
              ))}
              {listings.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-gray-400 mb-4">No listings yet</p>
                  <button onClick={() => setTab("services")} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold">Add Your First Service</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bookings */}
        {tab === "bookings" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white">Incoming Bookings ({bookings.length})</h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {bookings.map((b) => (
                <div key={b.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{b.listingName}</p>
                    <p className="text-xs text-gray-500">
                      {b.checkIn ? `${b.checkIn} → ${b.checkOut}` : "No dates"} • {b.guests} guest{b.guests > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-amber-600 dark:text-amber-400">{b.totalPrice ? `${b.totalPrice.toLocaleString()} DZD` : "—"}</p>
                    <p className="text-xs text-gray-500 capitalize">{b.status}</p>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && (
                <div className="p-12 text-center text-gray-400">No bookings yet</div>
              )}
            </div>
          </div>
        )}

        {/* Add Service (Supabase) */}
        {tab === "services" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white text-xl mb-2">Add Your Service</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Submit your hotel, restaurant, tourist place or taxi service. It will be reviewed and published within 48 hours.</p>

            {serviceSuccess && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3 text-green-700 dark:text-green-400 text-sm font-semibold">
                <CheckCircle2 size={18} /> Service submitted successfully! Our team will review it within 48 hours.
              </motion.div>
            )}

            {/* Service type tabs */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {(["hotel", "restaurant", "place", "taxi"] as ServiceType[]).map((t) => (
                <button key={t} onClick={() => { setServiceType(t); setServiceForm({}); setUploadedImgUrl(""); setServiceImgPreview(""); setServiceImg(null); }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border ${serviceType === t ? "bg-amber-500 text-white border-amber-500 shadow-md" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-amber-300"}`}>
                  {t === "hotel" ? "🏨" : t === "restaurant" ? "🍽️" : t === "place" ? "🏛️" : "🚕"} {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            <form onSubmit={handleServiceSubmit} className="space-y-4">
              {/* Image upload */}
              {serviceType !== "taxi" && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Photo</label>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                    onChange={(e) => { if (e.target.files?.[0]) handleImageSelect(e.target.files[0]); }} />
                  {serviceImgPreview ? (
                    <div className="relative w-full h-40 rounded-2xl overflow-hidden border-2 border-amber-300">
                      <img src={serviceImgPreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3">
                        {!uploadedImgUrl && (
                          <button type="button" onClick={handleImageUpload} disabled={uploadingImg}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold disabled:opacity-70">
                            {uploadingImg ? "Uploading..." : "⬆️ Upload Image"}
                          </button>
                        )}
                        {uploadedImgUrl && (
                          <span className="flex items-center gap-2 bg-green-500 text-white px-3 py-2 rounded-xl text-sm font-bold"><CheckCircle2 size={14} /> Uploaded!</span>
                        )}
                        <button type="button" onClick={() => { setServiceImg(null); setServiceImgPreview(""); setUploadedImgUrl(""); }}
                          className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-xl">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-amber-400 hover:text-amber-500 transition-all">
                      <Upload size={24} />
                      <span className="text-sm font-semibold">Click to upload a photo</span>
                      <span className="text-xs">JPG, PNG, WebP • Max 10MB</span>
                    </button>
                  )}
                  {!uploadedImgUrl && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-400 mb-1">Or enter image URL directly:</p>
                      <input value={serviceForm.image_url || ""} onChange={(e) => setServiceForm((f) => ({ ...f, image_url: e.target.value }))}
                        placeholder="https://example.com/image.jpg"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SERVICE_FIELDS[serviceType].map((f) => (
                  <div key={f.key} className={f.key === "description" ? "sm:col-span-2" : ""}>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      {f.label} {f.required && <span className="text-red-500">*</span>}
                    </label>
                    {f.key === "description" ? (
                      <textarea value={serviceForm[f.key] || ""} onChange={(e) => setServiceForm((form) => ({ ...form, [f.key]: e.target.value }))}
                        placeholder={f.placeholder} rows={3} required={f.required}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none text-sm" />
                    ) : (
                      <input type={f.type || "text"} value={serviceForm[f.key] || ""} onChange={(e) => setServiceForm((form) => ({ ...form, [f.key]: e.target.value }))}
                        placeholder={f.placeholder} required={f.required}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm" />
                    )}
                  </div>
                ))}
              </div>

              {serviceError && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{serviceError}</p>}
              <button type="submit" disabled={submittingService}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl font-bold transition-all">
                {submittingService ? "Submitting..." : "Submit for Review →"}
              </button>
            </form>
          </div>
        )}

        {/* Add Classic Listing */}
        {tab === "add" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white text-xl mb-6">Add Classic Listing</h3>
            {addSuccess && (
              <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-700 dark:text-green-400 text-sm font-medium">
                ✅ Listing submitted for review! It will appear once approved by admin.
              </div>
            )}
            <form onSubmit={handleAddListing} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Type *</label>
                  <select value={addForm.type} onChange={(e) => setAddForm((f) => ({ ...f, type: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400">
                    {["hotel", "restaurant", "attraction", "guide", "car_rental", "taxi", "airbnb"].map((t) => (
                      <option key={t} value={t}>{t.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">City *</label>
                  <input value={addForm.city} onChange={(e) => setAddForm((f) => ({ ...f, city: e.target.value }))} placeholder="e.g. Algiers"
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
              {[
                { key: "nameEn", label: "Name (English) *", placeholder: "El Djazair Grand Hotel" },
                { key: "nameFr", label: "Name (French)", placeholder: "Hôtel El Djazair" },
                { key: "nameAr", label: "Name (Arabic)", placeholder: "فندق الجزائر" },
                { key: "addressEn", label: "Address *", placeholder: "12 Rue Didouche Mourad" },
                { key: "descEn", label: "Description", placeholder: "A brief description..." },
                { key: "phone", label: "Phone", placeholder: "+213 21 000 000" },
                { key: "imageUrl", label: "Image URL", placeholder: "https://..." },
                { key: "priceFrom", label: "Price From (DZD)", placeholder: "5000" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{f.label}</label>
                  {f.key === "descEn" ? (
                    <textarea value={addForm[f.key as keyof typeof addForm]} onChange={(e) => setAddForm((form) => ({ ...form, [f.key]: e.target.value }))}
                      placeholder={f.placeholder} rows={3}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" />
                  ) : (
                    <input value={addForm[f.key as keyof typeof addForm]} onChange={(e) => setAddForm((form) => ({ ...form, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  )}
                </div>
              ))}
              {addError && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{addError}</p>}
              <button type="submit" disabled={adding} className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl font-bold transition-all">
                {adding ? "Submitting..." : "Submit for Review"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
