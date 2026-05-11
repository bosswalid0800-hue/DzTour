import { motion } from "framer-motion";
import { Shield, Lock, Eye, Database, Bell, Trash2 } from "lucide-react";

const SECTIONS = [
  {
    Icon: Database,
    title: "Information We Collect",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    items: [
      "Account information: name, email address, phone number",
      "Profile data you provide when registering as a traveler or partner",
      "Booking and reservation details",
      "Reviews and ratings you submit",
      "Device information: IP address, browser type, operating system",
      "Usage data: pages visited, search queries, clicks",
      "Location data: when you use map or GPS features (with your consent)",
    ],
  },
  {
    Icon: Eye,
    title: "How We Use Your Information",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    items: [
      "To provide, maintain, and improve the DzTour platform",
      "To process bookings and reservations",
      "To send booking confirmations and important service updates",
      "To personalize your experience and recommend relevant content",
      "To enable partner businesses to respond to your reviews",
      "To detect and prevent fraud, abuse, or security incidents",
      "To comply with legal obligations under Algerian law",
    ],
  },
  {
    Icon: Shield,
    title: "Information Sharing",
    color: "text-green-500",
    bg: "bg-green-500/10",
    items: [
      "We do NOT sell your personal data to third parties",
      "Partner businesses receive only the data necessary to fulfill your booking",
      "We may share data with payment processors (BaridiMob, CCP) for transactions",
      "We may disclose information if required by Algerian law enforcement",
      "Aggregate anonymized statistics may be shared with partners and investors",
    ],
  },
  {
    Icon: Lock,
    title: "Data Security",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    items: [
      "All passwords are hashed using bcrypt — we never store plain text passwords",
      "Authentication uses industry-standard JWT tokens",
      "All data is transmitted over encrypted HTTPS connections",
      "Access to user data is restricted to authorized team members only",
      "Regular security audits and vulnerability assessments",
    ],
  },
  {
    Icon: Bell,
    title: "Cookies & Tracking",
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    items: [
      "We use essential cookies required for the platform to function",
      "Language preference cookies store your selected language (AR/FR/EN)",
      "Authentication cookies maintain your login session",
      "We do NOT use third-party advertising trackers or cookies",
      "You can disable non-essential cookies in your browser settings",
    ],
  },
  {
    Icon: Trash2,
    title: "Your Rights",
    color: "text-teal-500",
    bg: "bg-teal-500/10",
    items: [
      "Right to access: Request a copy of all data we hold about you",
      "Right to correction: Update or correct inaccurate personal information",
      "Right to deletion: Request deletion of your account and associated data",
      "Right to portability: Receive your data in a machine-readable format",
      "Right to withdraw consent: Opt out of optional data processing at any time",
      "To exercise any right, contact us at: dztour.algeria@gmail.com",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 pt-16">

      {/* Hero */}
      <section className="py-20 bg-gradient-to-br from-gray-950 to-gray-900">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-green-500/15 border border-green-500/30 text-green-400 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-6">
              <Shield className="w-3.5 h-3.5" /> Privacy First
            </div>
            <h1 className="text-5xl font-black text-white mb-4">Privacy <span className="text-amber-400">Policy</span></h1>
            <p className="text-gray-400 max-w-xl mx-auto">
              Your privacy matters to us. This policy explains how DzTour collects, uses, and protects your personal information.
            </p>
            <p className="text-gray-500 text-sm mt-4">Last updated: May 2026</p>
          </motion.div>
        </div>
      </section>

      {/* Intro */}
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-4">
        <div className="p-6 rounded-2xl bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-green-800 dark:text-green-300 mb-1">Our Privacy Commitment</p>
              <p className="text-sm text-green-700 dark:text-green-400 leading-relaxed">
                DzTour is committed to protecting your privacy. We collect only the data necessary to provide our services, we never sell your data, and you have full control over your information at all times.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        {SECTIONS.map((section, i) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl ${section.bg} flex items-center justify-center`}>
                <section.Icon className={`w-5 h-5 ${section.color}`} />
              </div>
              <h2 className="text-lg font-black text-gray-900 dark:text-white">{section.title}</h2>
            </div>
            <ul className="space-y-2">
              {section.items.map((item, j) => (
                <li key={j} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                  <span className={`w-1.5 h-1.5 rounded-full ${section.color.replace("text-", "bg-")} mt-1.5 shrink-0`} />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}

        {/* Data Retention */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
        >
          <div className="bg-gray-900 px-6 py-4">
            <h2 className="font-black text-white">Data Retention</h2>
          </div>
          <div className="p-6">
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              {[
                { type: "Account Data", period: "Until account deletion", color: "text-amber-500" },
                { type: "Booking History", period: "3 years (legal requirement)", color: "text-blue-500" },
                { type: "Review Data", period: "Until manual deletion", color: "text-emerald-500" },
                { type: "Session Tokens", period: "7 days (auto-expiry)", color: "text-purple-500" },
                { type: "Usage Logs", period: "90 days", color: "text-rose-500" },
                { type: "Payment Records", period: "5 years (Algerian law)", color: "text-teal-500" },
              ].map((item) => (
                <div key={item.type} className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className={`font-bold ${item.color} text-xs mb-0.5`}>{item.type}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">{item.period}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Contact */}
        <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800">
          <p className="font-bold text-amber-800 dark:text-amber-300 mb-2">Privacy Questions or Requests?</p>
          <p className="text-sm text-amber-700 dark:text-amber-400">
            Contact our privacy team at{" "}
            <a href="mailto:dztour.algeria@gmail.com" className="underline hover:no-underline font-bold">dztour.algeria@gmail.com</a>
            {" "}or WhatsApp{" "}
            <a href="https://wa.me/213557303447" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline font-bold">+213 557 303 447</a>.
            {" "}We will respond to all data requests within 30 days.
          </p>
        </div>

      </div>
    </div>
  );
}
