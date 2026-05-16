import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminRequest } from "./shared";
import type { ApiListing, ApiBooking } from "@/lib/api";

interface Analytics {
  totalUsers: number; totalPartners: number; pendingPartners: number;
  totalPlaces: number; totalHotels: number; totalRestaurants: number; totalTaxis: number;
  totalReviews: number; totalBookings: number;
  monthlyBookings: { month: string; count: number }[];
}

interface Props {
  listings: ApiListing[];
  bookings: ApiBooking[];
  stats: any;
}

export default function OverviewSection({ listings, bookings, stats }: Props) {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    adminRequest<Analytics>("/admin/analytics").then(setAnalytics).catch(() => {});
  }, []);

  const kpis = [
    { label: "Total Users", value: analytics?.totalUsers ?? stats?.totalUsers ?? 0, icon: "👥", color: "from-blue-500 to-indigo-600", sub: `${analytics?.totalPartners ?? 0} partners` },
    { label: "Listings (PG)", value: stats?.totalListings ?? 0, icon: "📍", color: "from-amber-500 to-orange-500", sub: `${listings.filter(l => l.status === "pending").length} pending` },
    { label: "Bookings", value: analytics?.totalBookings ?? stats?.totalBookings ?? 0, icon: "📋", color: "from-emerald-500 to-teal-600", sub: `${bookings.filter(b => b.status === "pending").length} pending` },
    { label: "Revenue", value: `${(stats?.totalRevenue ?? 0).toLocaleString()}`, icon: "💰", color: "from-purple-500 to-pink-600", sub: "DZD total" },
  ];

  const sbKpis = analytics ? [
    { label: "Tourist Places", value: analytics.totalPlaces, icon: "🏛️", color: "bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800" },
    { label: "Hotels", value: analytics.totalHotels, icon: "🏨", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800" },
    { label: "Restaurants", value: analytics.totalRestaurants, icon: "🍽️", color: "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800" },
    { label: "Transport", value: analytics.totalTaxis, icon: "🚕", color: "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800" },
    { label: "Reviews", value: analytics.totalReviews, icon: "⭐", color: "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800" },
    { label: "Partners", value: analytics.totalPartners, icon: "🤝", color: "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800" },
  ] : [];

  const maxBookings = Math.max(...(analytics?.monthlyBookings.map(m => m.count) ?? [1]), 1);

  return (
    <div className="space-y-6">
      {/* Main KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className={`bg-gradient-to-br ${k.color} rounded-2xl p-5 text-white`}>
            <div className="text-3xl mb-2">{k.icon}</div>
            <div className="text-2xl font-extrabold">{k.value}</div>
            <div className="text-white/90 text-sm font-medium mt-0.5">{k.label}</div>
            <div className="text-white/60 text-xs mt-0.5">{k.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Supabase content counts */}
      {sbKpis.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {sbKpis.map((k, i) => (
            <motion.div key={k.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
              className={`rounded-xl border p-3 text-center ${k.color}`}>
              <div className="text-xl mb-1">{k.icon}</div>
              <div className="text-lg font-extrabold">{k.value}</div>
              <div className="text-[11px] font-medium opacity-80">{k.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pending alerts */}
      {analytics && analytics.pendingPartners > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-bold text-amber-800 dark:text-amber-400">{analytics.pendingPartners} Partner{analytics.pendingPartners !== 1 ? "s" : ""} Awaiting Approval</p>
            <p className="text-sm text-amber-700/70 dark:text-amber-500">Go to the Partners section to review and approve them.</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly chart */}
        {analytics && analytics.monthlyBookings.length > 0 && (
          <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Bookings (6 months)</h3>
            <div className="flex items-end gap-2 h-32">
              {analytics.monthlyBookings.map(m => (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-gray-500 font-semibold">{m.count}</span>
                  <div className="w-full bg-amber-400/80 rounded-t-md transition-all" style={{ height: `${Math.max(4, (m.count / maxBookings) * 96)}px` }} />
                  <span className="text-[10px] text-gray-400">{m.month}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Listings */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Recent Listings</h3>
          <div className="space-y-3">
            {listings.slice(0, 6).map(l => (
              <div key={l.id} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{l.nameEn}</p>
                  <p className="text-xs text-gray-400">{l.type} · {l.city}</p>
                </div>
                <span className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                  l.status === "active" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : l.status === "pending" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : "bg-gray-100 text-gray-500 dark:bg-gray-700"
                }`}>{l.status}</span>
              </div>
            ))}
            {listings.length === 0 && <p className="text-sm text-gray-400 text-center py-6">No listings yet</p>}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Recent Bookings</h3>
          <div className="space-y-3">
            {bookings.slice(0, 6).map(b => (
              <div key={b.id} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{b.listingName}</p>
                  <p className="text-xs text-gray-400">{b.listingCity} · {b.listingType}</p>
                </div>
                <span className="shrink-0 text-xs font-bold text-amber-600 dark:text-amber-400">
                  {b.totalPrice ? `${b.totalPrice.toLocaleString()} DZD` : b.status}
                </span>
              </div>
            ))}
            {bookings.length === 0 && <p className="text-sm text-gray-400 text-center py-6">No bookings yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
