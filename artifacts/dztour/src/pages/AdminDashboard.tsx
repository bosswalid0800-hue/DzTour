import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { api, type ApiListing, type ApiBooking, type ApiPayment } from "@/lib/api";

const API = "/api";
function getToken() { return localStorage.getItem("dztour_token"); }
async function sbRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(options.headers as Record<string, string>) };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (!res.ok) { const e = await res.json().catch(() => ({ error: "Error" })); throw new Error(e.error ?? `HTTP ${res.status}`); }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  inactive: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  rejected: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  suspended: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  confirmed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
};

const METHOD_LABELS: Record<string, string> = {
  baridimob: "BaridiMob", ccp: "CCP", edahabia: "Edahabia", bank_transfer: "Bank Transfer",
};

type Tab = "overview" | "listings" | "bookings" | "users" | "payments" | "supabase";
type SbSection = "places" | "hotels" | "restaurants" | "taxis" | "bookings" | "reviews" | "users";

interface SbPlace { id: string; name: string; city: string; category?: string; status: string; created_at: string; }
interface SbHotel { id: string; hotel_name: string; city: string; stars?: number; price?: number; status: string; created_at: string; }
interface SbRestaurant { id: string; name: string; city: string; type?: string; rating?: number; status: string; created_at: string; }
interface SbTaxi { id: string; driver_name: string; phone: string; city: string; car_type?: string; available: boolean; status: string; created_at: string; }
interface SbBooking { id: number; place_name: string; place_type: string; guests?: number; total_price?: number; status: string; created_at: string; }
interface SbReview { id: string; user_name?: string; rating: number; comment?: string; place_type: string; created_at: string; }
interface SbUser { id: number; email: string; full_name?: string; role: string; created_at: string; }
interface SbStats { totalPlaces: number; totalHotels: number; totalRestaurants: number; totalTaxis: number; totalReviews: number; }
interface SbStatus { tables: Record<string, boolean>; sql?: string; }

function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-bold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl font-bold">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required }: { label: string; name: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">{label}{required && " *"}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
    </div>
  );
}

export default function AdminDashboard() {
  const { user, token } = useApp();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("overview");

  // Main dashboard state
  const [stats, setStats] = useState<any>(null);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [updatingPayment, setUpdatingPayment] = useState<number | null>(null);

  // Supabase state
  const [sbSection, setSbSection] = useState<SbSection>("places");
  const [sbStats, setSbStats] = useState<SbStats | null>(null);
  const [sbStatus, setSbStatus] = useState<SbStatus | null>(null);
  const [sbPlaces, setSbPlaces] = useState<SbPlace[]>([]);
  const [sbHotels, setSbHotels] = useState<SbHotel[]>([]);
  const [sbRestaurants, setSbRestaurants] = useState<SbRestaurant[]>([]);
  const [sbTaxis, setSbTaxis] = useState<SbTaxi[]>([]);
  const [sbBookings, setSbBookings] = useState<SbBooking[]>([]);
  const [sbReviews, setSbReviews] = useState<SbReview[]>([]);
  const [sbUsers, setSbUsers] = useState<SbUser[]>([]);
  const [sbLoading, setSbLoading] = useState(false);
  const [sbError, setSbError] = useState<string | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [migrateResult, setMigrateResult] = useState<any>(null);
  const [showSql, setShowSql] = useState(false);

  // Modals
  const [modal, setModal] = useState<{ type: "place" | "hotel" | "restaurant" | "taxi" | null; mode: "add" | "edit"; data?: any }>({ type: null, mode: "add" });
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    if (user && user.role !== "admin") { navigate("/"); return; }
  }, [token, user]);

  useEffect(() => {
    if (!token || !user || user.role !== "admin") return;
    Promise.all([
      api.admin.stats(),
      api.admin.listings(),
      api.admin.bookings(),
      api.admin.users(),
      api.admin.payments(),
    ]).then(([s, l, b, u, p]) => {
      setStats(s); setListings(l); setBookings(b); setUsers(u as any[]); setPayments(p);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token, user]);

  const loadSbData = useCallback(async () => {
    if (!token) return;
    setSbLoading(true); setSbError(null);
    try {
      const [statsData, statusData] = await Promise.all([
        sbRequest<SbStats>("/sb/admin/stats"),
        sbRequest<SbStatus>("/sb/status"),
      ]);
      setSbStats(statsData);
      setSbStatus(statusData);
    } catch (e: any) {
      setSbError(e.message);
    } finally {
      setSbLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (tab === "supabase") loadSbData();
  }, [tab]);

  const loadSbSection = useCallback(async (section: SbSection) => {
    setSbLoading(true); setSbError(null);
    try {
      if (section === "places") { const d = await sbRequest<SbPlace[]>("/sb/places"); setSbPlaces(d); }
      else if (section === "hotels") { const d = await sbRequest<SbHotel[]>("/sb/hotels"); setSbHotels(d); }
      else if (section === "restaurants") { const d = await sbRequest<SbRestaurant[]>("/sb/restaurants"); setSbRestaurants(d); }
      else if (section === "taxis") { const d = await sbRequest<SbTaxi[]>("/sb/taxis"); setSbTaxis(d); }
      else if (section === "bookings") { const d = await sbRequest<SbBooking[]>("/sb/reviews"); setSbBookings(d as any); }
      else if (section === "reviews") { const d = await sbRequest<SbReview[]>("/sb/reviews"); setSbReviews(d); }
    } catch (e: any) { setSbError(e.message); }
    finally { setSbLoading(false); }
  }, []);

  useEffect(() => {
    if (tab === "supabase") loadSbSection(sbSection);
  }, [sbSection, tab]);

  const runMigration = async () => {
    setMigrating(true);
    try {
      const result = await sbRequest<any>("/sb/migrate", { method: "POST" });
      setMigrateResult(result);
      await loadSbData();
    } catch (e: any) { setMigrateResult({ error: e.message }); }
    finally { setMigrating(false); }
  };

  const openAdd = (type: "place" | "hotel" | "restaurant" | "taxi") => {
    setFormData({});
    setModal({ type, mode: "add" });
  };

  const openEdit = (type: "place" | "hotel" | "restaurant" | "taxi", data: any) => {
    const mapped: Record<string, string> = {};
    Object.entries(data).forEach(([k, v]) => { mapped[k] = v == null ? "" : String(v); });
    setFormData(mapped);
    setModal({ type, mode: "edit", data });
  };

  const closeModal = () => { setModal({ type: null, mode: "add" }); setFormData({}); };

  const saveForm = async () => {
    if (!modal.type) return;
    setSaving(true);
    try {
      const urlMap = { place: "/sb/places", hotel: "/sb/hotels", restaurant: "/sb/restaurants", taxi: "/sb/taxis" };
      const url = urlMap[modal.type];
      const body: Record<string, any> = {};
      Object.entries(formData).forEach(([k, v]) => { if (v !== "") body[k] = v; });

      if (modal.mode === "add") {
        await sbRequest(url, { method: "POST", body: JSON.stringify(body) });
      } else {
        await sbRequest(`${url}/${modal.data.id}`, { method: "PUT", body: JSON.stringify(body) });
      }
      closeModal();
      loadSbSection(sbSection);
      loadSbData();
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const deleteItem = async (id: string, type: "place" | "hotel" | "restaurant" | "taxi") => {
    if (!confirm("Delete this item?")) return;
    setDeleting(id);
    const urlMap = { place: "/sb/places", hotel: "/sb/hotels", restaurant: "/sb/restaurants", taxi: "/sb/taxis" };
    try {
      await sbRequest(`${urlMap[type]}/${id}`, { method: "DELETE" });
      loadSbSection(sbSection);
      loadSbData();
    } catch (e: any) { alert(e.message); }
    finally { setDeleting(null); }
  };

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try {
      const updated = await api.listings.updateStatus(id, status);
      setListings((prev) => prev.map((l) => l.id === id ? updated : l));
    } catch {}
    setUpdating(null);
  };

  const updatePaymentStatus = async (id: number, status: string) => {
    setUpdatingPayment(id);
    try {
      const updated = await api.admin.updatePayment(id, status);
      setPayments((prev) => prev.map((p) => p.id === id ? updated : p));
    } catch {}
    setUpdatingPayment(null);
  };

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full" />
    </div>
  );

  if (user.role !== "admin") return null;

  const pendingPayments = payments.filter((p) => p.status === "pending").length;

  const TABS: { id: Tab; label: string; icon: string; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "listings", label: "Listings", icon: "📍" },
    { id: "bookings", label: "Bookings", icon: "📋" },
    { id: "users", label: "Users", icon: "👥" },
    { id: "payments", label: "Payments", icon: "💳", badge: pendingPayments },
    { id: "supabase", label: "Supabase DB", icon: "🗄️" },
  ];

  const SB_SECTIONS: { id: SbSection; label: string; icon: string; count?: number }[] = [
    { id: "places", label: "Places", icon: "🏛️", count: sbStats?.totalPlaces },
    { id: "hotels", label: "Hotels", icon: "🏨", count: sbStats?.totalHotels },
    { id: "restaurants", label: "Restaurants", icon: "🍽️", count: sbStats?.totalRestaurants },
    { id: "taxis", label: "Taxis", icon: "🚕", count: sbStats?.totalTaxis },
    { id: "bookings", label: "Bookings", icon: "📋" },
    { id: "reviews", label: "Reviews", icon: "⭐", count: sbStats?.totalReviews },
  ];

  const STAT_CARDS = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: "👥", color: "from-blue-400 to-indigo-500" },
    { label: "Total Listings", value: stats?.totalListings ?? 0, icon: "📍", color: "from-amber-400 to-orange-500" },
    { label: "Total Bookings", value: stats?.totalBookings ?? 0, icon: "📋", color: "from-emerald-400 to-teal-500" },
    { label: "Revenue (DZD)", value: (stats?.totalRevenue ?? 0).toLocaleString(), icon: "💰", color: "from-purple-400 to-pink-500" },
  ];

  const allTablesOk = sbStatus ? Object.values(sbStatus.tables).every(Boolean) : false;
  const missingTables = sbStatus ? Object.entries(sbStatus.tables).filter(([, ok]) => !ok).map(([t]) => t) : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider bg-amber-50 dark:bg-amber-900/30 px-3 py-1 rounded-full mb-2 inline-block">Admin Dashboard</span>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Platform Control Center</h1>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-2 mb-8 bg-white dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 w-fit flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t.id
                  ? "bg-amber-500 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <span>{t.icon}</span>
              {t.label}
              {t.badge != null && t.badge > 0 && (
                <span className="absolute -top-1 -end-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">{t.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ─────────────────────────────────────────── */}
        {tab === "overview" && (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {STAT_CARDS.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white`}>
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className="text-2xl font-extrabold">{s.value}</div>
                  <div className="text-white/75 text-sm mt-0.5">{s.label}</div>
                </motion.div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Recent Listings</h3>
                <div className="space-y-3">
                  {listings.slice(0, 5).map((l) => (
                    <div key={l.id} className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{l.nameEn}</p>
                        <p className="text-xs text-gray-500">{l.type} • {l.city}</p>
                      </div>
                      <span className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full ml-2 ${STATUS_COLORS[l.status]}`}>{l.status}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Recent Bookings</h3>
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{b.listingName}</p>
                        <p className="text-xs text-gray-500">{b.listingCity}</p>
                      </div>
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 ml-2">
                        {b.totalPrice ? `${b.totalPrice.toLocaleString()} DZD` : b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── LISTINGS ─────────────────────────────────────────── */}
        {tab === "listings" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white">All Listings ({listings.length})</h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {listings.map((l) => (
                <div key={l.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">{l.nameEn}</p>
                    <p className="text-xs text-gray-500">{l.type} • {l.city} • ⭐ {l.rating.toFixed(1)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[l.status]}`}>{l.status}</span>
                    {l.status === "pending" && (
                      <>
                        <button onClick={() => updateStatus(l.id, "active")} disabled={updating === l.id}
                          className="text-xs font-semibold px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all disabled:opacity-50">Approve</button>
                        <button onClick={() => updateStatus(l.id, "rejected")} disabled={updating === l.id}
                          className="text-xs font-semibold px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all disabled:opacity-50">Reject</button>
                      </>
                    )}
                    {l.status === "active" && (
                      <button onClick={() => updateStatus(l.id, "inactive")} disabled={updating === l.id}
                        className="text-xs font-semibold px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-all disabled:opacity-50">Suspend</button>
                    )}
                  </div>
                </div>
              ))}
              {listings.length === 0 && <div className="p-12 text-center text-gray-400">No listings yet</div>}
            </div>
          </div>
        )}

        {/* ── BOOKINGS ─────────────────────────────────────────── */}
        {tab === "bookings" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white">All Bookings ({bookings.length})</h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {bookings.map((b) => (
                <div key={b.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{b.listingName}</p>
                    <p className="text-xs text-gray-500">{b.listingCity} • {b.listingType}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                      {b.totalPrice ? `${b.totalPrice.toLocaleString()} DZD` : "—"}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">{b.status}</p>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && <div className="p-12 text-center text-gray-400">No bookings yet</div>}
            </div>
          </div>
        )}

        {/* ── USERS ────────────────────────────────────────────── */}
        {tab === "users" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white">All Users ({users.length})</h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {users.map((u: any) => (
                <div key={u.id} className="p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {u.name[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">{u.name}</p>
                    <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    u.role === "admin" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" :
                    u.role === "partner" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  } capitalize`}>{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PAYMENTS ─────────────────────────────────────────── */}
        {tab === "payments" && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">All Payments ({payments.length})</h3>
              <div className="flex items-center gap-3 text-xs">
                <span className="font-semibold text-amber-600">{pendingPayments} pending</span>
                <span className="text-gray-400">•</span>
                <span className="text-green-600 font-semibold">{payments.filter(p => p.status === "confirmed").length} confirmed</span>
              </div>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {payments.map((p) => (
                <div key={p.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{p.name}</p>
                      <span className="text-xs text-gray-400 shrink-0">{p.email}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{p.planName} • {METHOD_LABELS[p.method] ?? p.method}</p>
                    <p className="text-xs font-mono text-gray-400">Ref: {p.transactionRef}</p>
                    {p.notes && <p className="text-xs text-gray-400 mt-1 italic truncate">{p.notes}</p>}
                    <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-2">
                    <p className="font-black text-sm text-gray-900 dark:text-white">{p.amount.toLocaleString()} {p.currency}</p>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${PAYMENT_STATUS_COLORS[p.status]}`}>{p.status}</span>
                    {p.status === "pending" && (
                      <div className="flex gap-1.5">
                        <button onClick={() => updatePaymentStatus(p.id, "confirmed")} disabled={updatingPayment === p.id}
                          className="text-[10px] font-black px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all disabled:opacity-50">✓ Confirm</button>
                        <button onClick={() => updatePaymentStatus(p.id, "rejected")} disabled={updatingPayment === p.id}
                          className="text-[10px] font-black px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all disabled:opacity-50">✗ Reject</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {payments.length === 0 && <div className="p-12 text-center text-gray-400">No payments yet</div>}
            </div>
          </div>
        )}

        {/* ── SUPABASE DB ───────────────────────────────────────── */}
        {tab === "supabase" && (
          <div className="space-y-6">
            {/* DB Status Banner */}
            <div className={`rounded-2xl p-5 flex items-start justify-between gap-4 ${
              allTablesOk
                ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                : "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800"
            }`}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{allTablesOk ? "✅" : "⚠️"}</span>
                  <p className="font-bold text-gray-900 dark:text-white">
                    {allTablesOk ? "All 7 tables ready" : `${missingTables.length} table(s) missing: ${missingTables.join(", ")}`}
                  </p>
                </div>
                <p className="text-xs text-gray-500">Connected to: njxzndnevdumnvwxjfcr.supabase.co</p>
                {sbError && <p className="text-xs text-red-500 mt-1">{sbError}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                {!allTablesOk && (
                  <button onClick={runMigration} disabled={migrating}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-2">
                    {migrating ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "⚡"}
                    {migrating ? "Creating..." : "Create Tables"}
                  </button>
                )}
                <button onClick={loadSbData} disabled={sbLoading}
                  className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all">
                  🔄 Refresh
                </button>
              </div>
            </div>

            {/* Migration result */}
            {migrateResult && (
              <div className={`rounded-xl p-4 text-sm ${migrateResult.ok ? "bg-green-50 dark:bg-green-900/20 text-green-700" : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300"}`}>
                {migrateResult.ok
                  ? "✅ Tables created successfully via exec_sql RPC!"
                  : (
                    <div>
                      <p className="font-semibold mb-2">⚠️ {migrateResult.message}</p>
                      <button onClick={() => setShowSql(!showSql)} className="text-amber-600 font-semibold underline text-xs">
                        {showSql ? "Hide SQL" : "Show SQL to copy"}
                      </button>
                      {showSql && migrateResult.sql && (
                        <pre className="mt-3 bg-gray-900 text-green-400 rounded-xl p-4 text-xs overflow-auto max-h-64 whitespace-pre-wrap">{migrateResult.sql}</pre>
                      )}
                    </div>
                  )
                }
              </div>
            )}

            {/* Supabase Stats */}
            {sbStats && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: "Places", value: sbStats.totalPlaces, icon: "🏛️", color: "from-teal-400 to-emerald-500" },
                  { label: "Hotels", value: sbStats.totalHotels, icon: "🏨", color: "from-blue-400 to-indigo-500" },
                  { label: "Restaurants", value: sbStats.totalRestaurants, icon: "🍽️", color: "from-orange-400 to-amber-500" },
                  { label: "Taxis", value: sbStats.totalTaxis, icon: "🚕", color: "from-yellow-400 to-orange-500" },
                  { label: "Reviews", value: sbStats.totalReviews, icon: "⭐", color: "from-purple-400 to-pink-500" },
                ].map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    className={`bg-gradient-to-br ${s.color} rounded-2xl p-4 text-white`}>
                    <div className="text-2xl mb-1">{s.icon}</div>
                    <div className="text-xl font-extrabold">{s.value}</div>
                    <div className="text-white/75 text-xs">{s.label}</div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Table Status Cards */}
            {sbStatus && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Table Status</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {Object.entries(sbStatus.tables).map(([name, ok]) => (
                    <div key={name} className={`rounded-xl p-3 text-center text-xs font-semibold ${
                      ok ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
                         : "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800"
                    }`}>
                      <div className="text-base mb-1">{ok ? "✅" : "❌"}</div>
                      {name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section Sub-Nav */}
            <div className="flex gap-2 flex-wrap">
              {SB_SECTIONS.map(s => (
                <button key={s.id} onClick={() => setSbSection(s.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                    sbSection === s.id
                      ? "bg-indigo-600 text-white"
                      : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50"
                  }`}>
                  {s.icon} {s.label}
                  {s.count != null && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${sbSection === s.id ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-500"}`}>
                      {s.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Section Content */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
              {/* Places */}
              {sbSection === "places" && (
                <>
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 dark:text-white">Tourist Places ({sbPlaces.length})</h3>
                    <button onClick={() => openAdd("place")} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl">+ Add Place</button>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sbLoading && <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto" /></div>}
                    {!sbLoading && sbPlaces.map(p => (
                      <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.city}{p.category ? ` • ${p.category}` : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status] ?? STATUS_COLORS.active}`}>{p.status}</span>
                          <button onClick={() => openEdit("place", p)} className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Edit</button>
                          <button onClick={() => deleteItem(p.id, "place")} disabled={deleting === p.id} className="text-xs px-2.5 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-50">Delete</button>
                        </div>
                      </div>
                    ))}
                    {!sbLoading && sbPlaces.length === 0 && <div className="p-10 text-center text-gray-400">No places yet</div>}
                  </div>
                </>
              )}

              {/* Hotels */}
              {sbSection === "hotels" && (
                <>
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 dark:text-white">Hotels ({sbHotels.length})</h3>
                    <button onClick={() => openAdd("hotel")} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl">+ Add Hotel</button>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sbLoading && <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto" /></div>}
                    {!sbLoading && sbHotels.map(h => (
                      <div key={h.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">{h.hotel_name}</p>
                          <p className="text-xs text-gray-500">{h.city} • {"⭐".repeat(h.stars ?? 0)} {h.price ? `• ${h.price.toLocaleString()} DZD/night` : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[h.status] ?? STATUS_COLORS.active}`}>{h.status}</span>
                          <button onClick={() => openEdit("hotel", h)} className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Edit</button>
                          <button onClick={() => deleteItem(h.id, "hotel")} disabled={deleting === h.id} className="text-xs px-2.5 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-50">Delete</button>
                        </div>
                      </div>
                    ))}
                    {!sbLoading && sbHotels.length === 0 && <div className="p-10 text-center text-gray-400">No hotels yet</div>}
                  </div>
                </>
              )}

              {/* Restaurants */}
              {sbSection === "restaurants" && (
                <>
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 dark:text-white">Restaurants ({sbRestaurants.length})</h3>
                    <button onClick={() => openAdd("restaurant")} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl">+ Add Restaurant</button>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sbLoading && <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto" /></div>}
                    {!sbLoading && sbRestaurants.map(r => (
                      <div key={r.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">{r.name}</p>
                          <p className="text-xs text-gray-500">{r.city}{r.type ? ` • ${r.type}` : ""}{r.rating ? ` • ⭐ ${r.rating}` : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[r.status] ?? STATUS_COLORS.active}`}>{r.status}</span>
                          <button onClick={() => openEdit("restaurant", r)} className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Edit</button>
                          <button onClick={() => deleteItem(r.id, "restaurant")} disabled={deleting === r.id} className="text-xs px-2.5 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-50">Delete</button>
                        </div>
                      </div>
                    ))}
                    {!sbLoading && sbRestaurants.length === 0 && <div className="p-10 text-center text-gray-400">No restaurants yet</div>}
                  </div>
                </>
              )}

              {/* Taxis */}
              {sbSection === "taxis" && (
                <>
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 dark:text-white">Taxis ({sbTaxis.length})</h3>
                    <button onClick={() => openAdd("taxi")} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl">+ Add Taxi</button>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sbLoading && <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto" /></div>}
                    {!sbLoading && sbTaxis.map(t => (
                      <div key={t.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">{t.driver_name}</p>
                          <p className="text-xs text-gray-500">{t.phone} • {t.city}{t.car_type ? ` • ${t.car_type}` : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${t.available ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-500"}`}>
                            {t.available ? "Available" : "Busy"}
                          </span>
                          <button onClick={() => openEdit("taxi", t)} className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Edit</button>
                          <button onClick={() => deleteItem(t.id, "taxi")} disabled={deleting === t.id} className="text-xs px-2.5 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-50">Delete</button>
                        </div>
                      </div>
                    ))}
                    {!sbLoading && sbTaxis.length === 0 && <div className="p-10 text-center text-gray-400">No taxis yet</div>}
                  </div>
                </>
              )}

              {/* Reviews */}
              {sbSection === "reviews" && (
                <>
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white">Reviews ({sbReviews.length})</h3>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sbLoading && <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto" /></div>}
                    {!sbLoading && sbReviews.map(r => (
                      <div key={r.id} className="p-4 flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{r.user_name ?? "Anonymous"}</p>
                            <span className="text-xs text-gray-400">{r.place_type}</span>
                          </div>
                          <div className="flex items-center gap-1 mb-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i} className={i < r.rating ? "text-amber-400" : "text-gray-300"}>★</span>
                            ))}
                          </div>
                          {r.comment && <p className="text-xs text-gray-500 italic">{r.comment}</p>}
                        </div>
                        <p className="text-xs text-gray-400 shrink-0">{new Date(r.created_at).toLocaleDateString()}</p>
                      </div>
                    ))}
                    {!sbLoading && sbReviews.length === 0 && <div className="p-10 text-center text-gray-400">No reviews yet</div>}
                  </div>
                </>
              )}

              {/* Bookings from Supabase */}
              {sbSection === "bookings" && (
                <>
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white">Supabase Bookings ({sbBookings.length})</h3>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sbLoading && <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto" /></div>}
                    {!sbLoading && sbBookings.map((b: any) => (
                      <div key={b.id} className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{b.place_name}</p>
                          <p className="text-xs text-gray-500">{b.place_type} • {b.guests} guest(s)</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-amber-600">{b.total_price ? `${Number(b.total_price).toLocaleString()} DZD` : "—"}</p>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status] ?? STATUS_COLORS.pending}`}>{b.status}</span>
                        </div>
                      </div>
                    ))}
                    {!sbLoading && sbBookings.length === 0 && <div className="p-10 text-center text-gray-400">No bookings yet</div>}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS ──────────────────────────────────────────────── */}
      <Modal
        open={modal.type === "place"}
        title={`${modal.mode === "add" ? "Add" : "Edit"} Tourist Place`}
        onClose={closeModal}
      >
        <div className="space-y-3">
          <Field label="Name" name="name" value={formData.name ?? ""} onChange={v => setFormData(p => ({ ...p, name: v }))} required />
          <Field label="City" name="city" value={formData.city ?? ""} onChange={v => setFormData(p => ({ ...p, city: v }))} required />
          <Field label="Category" name="category" value={formData.category ?? ""} onChange={v => setFormData(p => ({ ...p, category: v }))} />
          <Field label="Description" name="description" value={formData.description ?? ""} onChange={v => setFormData(p => ({ ...p, description: v }))} />
          <Field label="Image URL" name="image_url" value={formData.image_url ?? ""} onChange={v => setFormData(p => ({ ...p, image_url: v }))} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitude" name="latitude" value={formData.latitude ?? ""} onChange={v => setFormData(p => ({ ...p, latitude: v }))} type="number" />
            <Field label="Longitude" name="longitude" value={formData.longitude ?? ""} onChange={v => setFormData(p => ({ ...p, longitude: v }))} type="number" />
          </div>
          <button onClick={saveForm} disabled={saving} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {modal.mode === "add" ? "Add Place" : "Save Changes"}
          </button>
        </div>
      </Modal>

      <Modal
        open={modal.type === "hotel"}
        title={`${modal.mode === "add" ? "Add" : "Edit"} Hotel`}
        onClose={closeModal}
      >
        <div className="space-y-3">
          <Field label="Hotel Name" name="hotel_name" value={formData.hotel_name ?? ""} onChange={v => setFormData(p => ({ ...p, hotel_name: v }))} required />
          <Field label="City" name="city" value={formData.city ?? ""} onChange={v => setFormData(p => ({ ...p, city: v }))} required />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stars (1-5)" name="stars" value={formData.stars ?? ""} onChange={v => setFormData(p => ({ ...p, stars: v }))} type="number" />
            <Field label="Price / night (DZD)" name="price" value={formData.price ?? ""} onChange={v => setFormData(p => ({ ...p, price: v }))} type="number" />
          </div>
          <Field label="Phone" name="phone" value={formData.phone ?? ""} onChange={v => setFormData(p => ({ ...p, phone: v }))} />
          <Field label="Address" name="address" value={formData.address ?? ""} onChange={v => setFormData(p => ({ ...p, address: v }))} />
          <Field label="Image URL" name="image_url" value={formData.image_url ?? ""} onChange={v => setFormData(p => ({ ...p, image_url: v }))} />
          <Field label="Description" name="description" value={formData.description ?? ""} onChange={v => setFormData(p => ({ ...p, description: v }))} />
          <button onClick={saveForm} disabled={saving} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {modal.mode === "add" ? "Add Hotel" : "Save Changes"}
          </button>
        </div>
      </Modal>

      <Modal
        open={modal.type === "restaurant"}
        title={`${modal.mode === "add" ? "Add" : "Edit"} Restaurant`}
        onClose={closeModal}
      >
        <div className="space-y-3">
          <Field label="Name" name="name" value={formData.name ?? ""} onChange={v => setFormData(p => ({ ...p, name: v }))} required />
          <Field label="City" name="city" value={formData.city ?? ""} onChange={v => setFormData(p => ({ ...p, city: v }))} required />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type (e.g. Algerian)" name="type" value={formData.type ?? ""} onChange={v => setFormData(p => ({ ...p, type: v }))} />
            <Field label="Rating (0-5)" name="rating" value={formData.rating ?? ""} onChange={v => setFormData(p => ({ ...p, rating: v }))} type="number" />
          </div>
          <Field label="Image URL" name="image_url" value={formData.image_url ?? ""} onChange={v => setFormData(p => ({ ...p, image_url: v }))} />
          <Field label="Description" name="description" value={formData.description ?? ""} onChange={v => setFormData(p => ({ ...p, description: v }))} />
          <button onClick={saveForm} disabled={saving} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {modal.mode === "add" ? "Add Restaurant" : "Save Changes"}
          </button>
        </div>
      </Modal>

      <Modal
        open={modal.type === "taxi"}
        title={`${modal.mode === "add" ? "Add" : "Edit"} Taxi`}
        onClose={closeModal}
      >
        <div className="space-y-3">
          <Field label="Driver Name" name="driver_name" value={formData.driver_name ?? ""} onChange={v => setFormData(p => ({ ...p, driver_name: v }))} required />
          <Field label="Phone" name="phone" value={formData.phone ?? ""} onChange={v => setFormData(p => ({ ...p, phone: v }))} required />
          <Field label="City" name="city" value={formData.city ?? ""} onChange={v => setFormData(p => ({ ...p, city: v }))} required />
          <Field label="Car Type" name="car_type" value={formData.car_type ?? ""} onChange={v => setFormData(p => ({ ...p, car_type: v }))} />
          <button onClick={saveForm} disabled={saving} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {modal.mode === "add" ? "Add Taxi" : "Save Changes"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
