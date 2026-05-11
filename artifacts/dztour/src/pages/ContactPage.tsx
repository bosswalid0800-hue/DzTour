import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Mail, Phone, MapPin, MessageSquare, Send, Clock,
  CheckCircle, AlertCircle,
} from "lucide-react";

const CONTACT_METHODS = [
  {
    Icon: Phone,
    label: "Phone & WhatsApp",
    value: "+213 557 303 447",
    href: "tel:+213557303447",
    sub: "Available 9:00 – 20:00 (GMT+1)",
    color: "bg-green-500",
    hoverBg: "hover:bg-green-50 dark:hover:bg-green-900/20",
    hoverBorder: "hover:border-green-300 dark:hover:border-green-700",
    iconText: "text-green-500",
  },
  {
    Icon: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    ),
    label: "WhatsApp",
    value: "Chat on WhatsApp",
    href: "https://wa.me/213557303447",
    sub: "Fastest response — usually within minutes",
    color: "bg-green-400",
    hoverBg: "hover:bg-green-50 dark:hover:bg-green-900/20",
    hoverBorder: "hover:border-green-300 dark:hover:border-green-700",
    iconText: "text-green-400",
  },
  {
    Icon: Mail,
    label: "Email",
    value: "dztour.algeria@gmail.com",
    href: "mailto:dztour.algeria@gmail.com",
    sub: "Response within 24 hours",
    color: "bg-blue-500",
    hoverBg: "hover:bg-blue-50 dark:hover:bg-blue-900/20",
    hoverBorder: "hover:border-blue-300 dark:hover:border-blue-700",
    iconText: "text-blue-500",
  },
  {
    Icon: MapPin,
    label: "Location",
    value: "Algiers, Algeria 🇩🇿",
    href: "https://maps.google.com/?q=Algiers,Algeria",
    sub: "Serving all 58 Algerian wilayas",
    color: "bg-amber-500",
    hoverBg: "hover:bg-amber-50 dark:hover:bg-amber-900/20",
    hoverBorder: "hover:border-amber-300 dark:hover:border-amber-700",
    iconText: "text-amber-500",
  },
];

const INQUIRY_TYPES = [
  "General Inquiry",
  "Partner / Business",
  "Technical Support",
  "Press & Media",
  "Investment",
  "Bug Report",
];

export default function ContactPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: "", email: "", phone: "", type: INQUIRY_TYPES[0], message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    await new Promise((r) => setTimeout(r, 1200));
    setStatus("sent");
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 pt-16">

      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=1400&q=80" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/50 to-gray-950" />
        </div>
        <div className="absolute top-10 -end-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-6">
              <MessageSquare className="w-3.5 h-3.5" /> Get in Touch
            </div>
            <h1 className="text-5xl font-black text-white mb-4">Contact <span className="text-amber-400">DzTour</span></h1>
            <p className="text-gray-300 text-lg">Whether you're a traveler, partner, or investor — we'd love to hear from you.</p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-5 gap-14">

          {/* Left — Contact Methods */}
          <div className="lg:col-span-2 space-y-4">
            <div className="mb-8">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Reach us directly</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Choose the most convenient method.</p>
            </div>

            {CONTACT_METHODS.map((m, i) => (
              <motion.a
                key={m.label}
                href={m.href}
                target={m.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-start gap-4 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 ${m.hoverBg} ${m.hoverBorder} transition-all group cursor-pointer`}
              >
                <div className={`w-11 h-11 rounded-xl ${m.color} flex items-center justify-center text-white shrink-0 shadow-sm group-hover:scale-110 transition-transform`}>
                  <m.Icon />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-0.5">{m.label}</p>
                  <p className={`font-bold ${m.iconText} text-sm`}>{m.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{m.sub}</p>
                </div>
              </motion.a>
            ))}

            {/* Hours */}
            <div className="mt-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <p className="text-xs font-black text-amber-700 dark:text-amber-400 uppercase tracking-wider">Office Hours</p>
              </div>
              {[
                { day: "Monday – Friday", hours: "09:00 – 20:00" },
                { day: "Saturday", hours: "10:00 – 18:00" },
                { day: "Sunday", hours: "Closed" },
              ].map((h) => (
                <div key={h.day} className="flex justify-between text-xs py-1 border-b border-amber-200/50 dark:border-amber-800/30 last:border-0">
                  <span className="text-gray-600 dark:text-gray-400">{h.day}</span>
                  <span className="font-bold text-amber-700 dark:text-amber-400">{h.hours}</span>
                </div>
              ))}
            </div>

            {/* Quick WhatsApp CTA */}
            <a
              href="https://wa.me/213557303447?text=Hello%20DzTour%2C%20I%20have%20a%20question%20about..."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-bold transition-all active:scale-95 shadow-lg shadow-green-200/50 dark:shadow-green-900/30"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              Chat on WhatsApp — Fastest Reply
            </a>
          </div>

          {/* Right — Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3"
          >
            <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Send us a message</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">We'll get back to you within 24 hours.</p>

              {status === "sent" ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-6">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Message Sent!</h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-xs">
                    Thank you for reaching out. We'll respond to your inquiry within 24 hours.
                  </p>
                  <button
                    onClick={() => { setForm({ name: "", email: "", phone: "", type: INQUIRY_TYPES[0], message: "" }); setStatus("idle"); }}
                    className="mt-6 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-all"
                  >
                    Send Another
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Email *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="your@email.com"
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Phone / WhatsApp</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+213 ..."
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Inquiry Type *</label>
                      <select
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all"
                      >
                        {INQUIRY_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Message *</label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us how we can help you..."
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all resize-none"
                    />
                  </div>

                  {status === "error" && (
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Something went wrong. Please try again or contact us via WhatsApp.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-amber-200/50 dark:shadow-amber-900/30"
                  >
                    {status === "sending" ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-400 text-center">
                    Or reach us instantly via{" "}
                    <a href="https://wa.me/213557303447" target="_blank" rel="noopener noreferrer" className="text-green-500 font-bold hover:underline">WhatsApp</a>
                    {" "}or{" "}
                    <a href="mailto:dztour.algeria@gmail.com" className="text-blue-500 font-bold hover:underline">Email</a>
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>

    </div>
  );
}
