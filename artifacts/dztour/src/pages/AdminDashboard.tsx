import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { api, type ApiListing, type ApiBooking, type ApiPayment } from "@/lib/api";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  inactive: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  rejected: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
};

type Tab = "overview" | "listings" | "bookings" | "users" | "payments";

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
};

const METHOD_LABELS: Record<string, string> = {
  baridimob: "BaridiMob",
  ccp: "CCP",
  edahabia: "Edahabia",
  bank_transfer: "Bank Transfer",
};

export default function AdminDashboard() {
  const { user, token } = useApp();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<any>(null);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [updatingPayment, setUpdatingPayment] = useState<number | null>(null);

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
      setStats(s);
      setListings(l);
      setBookings(b);
      setUsers(u as any[]);
      setPayments(p);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token, user]);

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

  const STAT_CARDS = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: "👥", color: "from-blue-400 to-indigo-500" },
    { label: "Total Listings", value: stats?.totalListings ?? 0, icon: "📍", color: "from-amber-400 to-orange-500" },
    { label: "Total Bookings", value: stats?.totalBookings ?? 0, icon: "📋", color: "from-emerald-400 to-teal-500" },
    { label: "Revenue (DZD)", value: (stats?.totalRevenue ?? 0).toLocaleString(), icon: "💰", color: "from-purple-400 to-pink-500" },
  ];

  const pendingPayments = payments.filter((p) => p.status === "pending").length;
  const TABS: { id: Tab; label: string; icon: string; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "listings", label: "Listings", icon: "📍" },
    { id: "bookings", label: "Bookings", icon: "📋" },
    { id: "users", label: "Users", icon: "👥" },
    { id: "payments", label: "Payments", icon: "💳", badge: pendingPayments },
  ];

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
                <span className="absolute -top-1 -end-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {STAT_CARDS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white`}
                >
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
                        <button
                          onClick={() => updateStatus(l.id, "active")}
                          disabled={updating === l.id}
                          className="text-xs font-semibold px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateStatus(l.id, "rejected")}
                          disabled={updating === l.id}
                          className="text-xs font-semibold px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {l.status === "active" && (
                      <button
                        onClick={() => updateStatus(l.id, "inactive")}
                        disabled={updating === l.id}
                        className="text-xs font-semibold px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-all disabled:opacity-50"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {listings.length === 0 && (
                <div className="p-12 text-center text-gray-400">No listings yet</div>
              )}
            </div>
          </div>
        )}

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
              {bookings.length === 0 && (
                <div className="p-12 text-center text-gray-400">No bookings yet</div>
              )}
            </div>
          </div>
        )}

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
                    <p className="text-xs text-gray-500 mb-1">
                      {p.planName} • {METHOD_LABELS[p.method] ?? p.method}
                    </p>
                    <p className="text-xs font-mono text-gray-400">Ref: {p.transactionRef}</p>
                    {p.notes && <p className="text-xs text-gray-400 mt-1 italic truncate">{p.notes}</p>}
                    <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-2">
                    <p className="font-black text-sm text-gray-900 dark:text-white">{p.amount.toLocaleString()} {p.currency}</p>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${PAYMENT_STATUS_COLORS[p.status]}`}>{p.status}</span>
                    {p.status === "pending" && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => updatePaymentStatus(p.id, "confirmed")}
                          disabled={updatingPayment === p.id}
                          className="text-[10px] font-black px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all disabled:opacity-50"
                        >
                          ✓ Confirm
                        </button>
                        <button
                          onClick={() => updatePaymentStatus(p.id, "rejected")}
                          disabled={updatingPayment === p.id}
                          className="text-[10px] font-black px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all disabled:opacity-50"
                        >
                          ✗ Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {payments.length === 0 && (
                <div className="p-12 text-center text-gray-400">No payments yet</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
