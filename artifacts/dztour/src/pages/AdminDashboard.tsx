import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { api, type ApiListing, type ApiBooking, type ApiPayment } from "@/lib/api";

import OverviewSection from "@/components/admin/OverviewSection";
import ContentSection from "@/components/admin/ContentSection";
import PartnersSection from "@/components/admin/PartnersSection";
import UsersSection from "@/components/admin/UsersSection";
import BookingsSection from "@/components/admin/BookingsSection";
import ReviewsSection from "@/components/admin/ReviewsSection";
import PaymentsSection from "@/components/admin/PaymentsSection";
import MediaSection from "@/components/admin/MediaSection";
import CmsSection from "@/components/admin/CmsSection";
import SystemSection from "@/components/admin/SystemSection";

type Section =
  | "overview"
  | "content"
  | "partners"
  | "users"
  | "bookings"
  | "reviews"
  | "payments"
  | "media"
  | "cms"
  | "system";

interface NavItem {
  id: Section;
  label: string;
  icon: string;
  badge?: number;
  description: string;
}

export default function AdminDashboard() {
  const { user, token } = useApp();
  const [, navigate] = useLocation();
  const [section, setSection] = useState<Section>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Shared data
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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
      api.admin.payments(),
    ]).then(([s, l, b, p]) => {
      setStats(s); setListings(l); setBookings(b); setPayments(p);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token, user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading admin panel…</p>
        </div>
      </div>
    );
  }

  if (user.role !== "admin") return null;

  const pendingPayments = payments.filter(p => p.status === "pending").length;
  const pendingListings = listings.filter(l => l.status === "pending").length;

  const NAV: NavItem[] = [
    { id: "overview",  label: "Overview",    icon: "📊", description: "Stats & recent activity" },
    { id: "content",   label: "Content",     icon: "📁", badge: pendingListings, description: "Places, Hotels, Restaurants, Transport" },
    { id: "partners",  label: "Partners",    icon: "🤝", description: "Approve & manage partners" },
    { id: "users",     label: "Users",       icon: "👥", description: "Manage user accounts" },
    { id: "bookings",  label: "Bookings",    icon: "📋", description: "All platform bookings" },
    { id: "reviews",   label: "Reviews",     icon: "⭐", description: "Moderate reviews" },
    { id: "payments",  label: "Payments",    icon: "💳", badge: pendingPayments, description: "Confirm & track payments" },
    { id: "media",     label: "Media",       icon: "🖼️", description: "File & image manager" },
    { id: "cms",       label: "CMS",         icon: "📝", description: "Homepage & site content" },
    { id: "system",    label: "System",      icon: "⚙️", description: "DB status & diagnostics" },
  ];

  const current = NAV.find(n => n.id === section)!;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-xl flex items-center justify-center text-white font-extrabold text-sm">DZ</div>
          <div>
            <p className="font-extrabold text-white text-sm leading-tight">DzTour Admin</p>
            <p className="text-white/40 text-[10px]">Back Office</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => { setSection(item.id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all relative ${
              section === item.id
                ? "bg-white/15 text-white"
                : "text-white/60 hover:text-white hover:bg-white/8"
            }`}
          >
            <span className="text-base w-5 text-center shrink-0">{item.icon}</span>
            <span className="text-sm font-medium">{item.label}</span>
            {item.badge != null && item.badge > 0 && (
              <span className="ml-auto min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                {item.badge > 99 ? "99+" : item.badge}
              </span>
            )}
            {section === item.id && (
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-amber-400 rounded-full" />
            )}
          </button>
        ))}
      </nav>

      {/* User info */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
            {user.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold truncate">{user.name}</p>
            <p className="text-white/40 text-[10px] capitalize">{user.role}</p>
          </div>
          <button onClick={() => navigate("/")} className="ml-auto text-white/40 hover:text-white/80 text-xs transition-colors" title="Go to site">🌐</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* ── Desktop sidebar ───────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-56 bg-slate-900 dark:bg-gray-900 shrink-0 fixed inset-y-0 left-0 z-30 border-r border-white/5">
        <SidebarContent />
      </aside>

      {/* ── Mobile sidebar overlay ──────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -224 }} animate={{ x: 0 }} exit={{ x: -224 }} transition={{ type: "tween", duration: 0.22 }}
              className="fixed inset-y-0 left-0 w-56 bg-slate-900 z-50 lg:hidden flex flex-col">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content ──────────────────────────────────── */}
      <div className="flex-1 lg:pl-56 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 sm:px-6 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
            ☰
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">{current.icon}</span>
              <h1 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg truncate">{current.label}</h1>
            </div>
            <p className="text-xs text-gray-400 hidden sm:block">{current.description}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {pendingPayments > 0 && (
              <button onClick={() => setSection("payments")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl border border-red-200 dark:border-red-800 hover:bg-red-100 transition-all">
                💳 {pendingPayments} pending
              </button>
            )}
            <a href="/" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
              🌐 View Site
            </a>
          </div>
        </header>

        {/* Section content */}
        <main className="flex-1 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div key={section} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
              {section === "overview"  && <OverviewSection listings={listings} bookings={bookings} stats={stats} />}
              {section === "content"   && <ContentSection />}
              {section === "partners"  && <PartnersSection />}
              {section === "users"     && <UsersSection />}
              {section === "bookings"  && <BookingsSection />}
              {section === "reviews"   && <ReviewsSection />}
              {section === "payments"  && <PaymentsSection />}
              {section === "media"     && <MediaSection />}
              {section === "cms"       && <CmsSection />}
              {section === "system"    && <SystemSection />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
