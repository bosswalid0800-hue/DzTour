import { motion } from "framer-motion";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  Users, Globe, Award, Shield, Heart, MapPin,
  Phone, Mail, ChevronRight, Star, Building2,
  Target, Zap, Handshake,
} from "lucide-react";

const STATS = [
  { value: "500+", label: "Tourism Listings", icon: MapPin, color: "text-amber-500" },
  { value: "58", label: "Algerian Cities", icon: Globe, color: "text-blue-500" },
  { value: "24,000+", label: "Happy Travelers", icon: Users, color: "text-emerald-500" },
  { value: "4.8★", label: "Average Rating", icon: Star, color: "text-rose-500" },
];

const VALUES = [
  {
    Icon: Heart,
    title: "Passion for Algeria",
    desc: "We believe Algeria is one of the world's most underrated travel destinations. Our mission is to change that.",
    color: "bg-rose-500/10 text-rose-500",
  },
  {
    Icon: Shield,
    title: "Trust & Transparency",
    desc: "Every listing is verified. Every review is real. We maintain rigorous quality standards to protect travelers.",
    color: "bg-blue-500/10 text-blue-500",
  },
  {
    Icon: Zap,
    title: "Innovation First",
    desc: "Built with modern technology — from real-time bookings to AI-powered recommendations and GPS navigation.",
    color: "bg-amber-500/10 text-amber-500",
  },
  {
    Icon: Handshake,
    title: "Supporting Local Business",
    desc: "We empower Algerian hotels, restaurants, guides, and tour operators with world-class digital tools.",
    color: "bg-emerald-500/10 text-emerald-500",
  },
  {
    Icon: Globe,
    title: "Multilingual Platform",
    desc: "Arabic, French, and English — fully localized with RTL support so every Algerian and visitor feels at home.",
    color: "bg-purple-500/10 text-purple-500",
  },
  {
    Icon: Target,
    title: "Investor-Ready Growth",
    desc: "Backed by a scalable architecture and clear monetization strategy, DzTour is built for sustainable growth.",
    color: "bg-teal-500/10 text-teal-500",
  },
];

const TEAM = [
  {
    name: "Khaled Walid Salmi",
    role: "Founder & CEO",
    bio: "Visionary entrepreneur and tech innovator passionate about showcasing Algeria's extraordinary beauty to the world. Built DzTour from the ground up with the goal of creating Algeria's premier digital tourism ecosystem.",
    initials: "KW",
    gradient: "from-amber-400 to-orange-600",
  },
];

const MILESTONES = [
  { year: "2023", event: "DzTour concept born — Algeria's first comprehensive tourism super-app" },
  { year: "2024", event: "Platform development begins. 22 founding listings across 5 cities." },
  { year: "2025", event: "Beta launch. 500+ listings. Partner onboarding begins. Map integration live." },
  { year: "2026", event: "Full multilingual platform (AR/FR/EN). Mobile app preparation. Investor roadshow." },
];

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">

      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=1600&q=80"
            alt="Algeria"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/60 via-gray-950/40 to-gray-950" />
        </div>
        <div className="absolute top-20 -start-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 -end-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-6">
              🇩🇿 Algeria's Tourism Super-App
            </div>
            <h1 className="text-5xl sm:text-6xl font-black text-white mb-6 leading-tight">
              About <span className="text-amber-400">DzTour</span>
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto mb-10">
              DzTour is a modern Algerian tourism platform created by <strong className="text-white">Khaled Walid Salmi</strong> to promote tourism, hotels, restaurants and tourist destinations across Algeria.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-amber-900/40">
                <Mail className="w-4 h-4" /> Contact Us
              </Link>
              <Link href="/join" className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold transition-all active:scale-95">
                <Building2 className="w-4 h-4" /> Become a Partner
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-16 max-w-5xl mx-auto px-6 z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-xl border border-gray-100 dark:border-gray-800 text-center"
            >
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Our Mission</span>
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2 mb-6 leading-tight">
              Putting Algeria on the<br />
              <span className="text-amber-500">global tourism map</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Algeria is one of Africa's largest countries, with an extraordinary diversity of landscapes — from the Mediterranean coastline to the Sahara Desert, ancient Roman ruins to vibrant Berber culture. Yet it remains underexplored by international travelers.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
              DzTour bridges this gap by providing a comprehensive, modern digital platform that connects travelers with Algeria's best hotels, restaurants, attractions, guides, and experiences — all in one place, in three languages.
            </p>
            <div className="flex flex-wrap gap-3">
              {["Hotels", "Restaurants", "Attractions", "Guides", "Transport", "Activities"].map((cat) => (
                <span key={cat} className="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-lg text-xs font-bold border border-amber-200 dark:border-amber-800">
                  {cat}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="grid grid-cols-2 gap-4">
              <img src="https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=400&q=85" alt="Algiers" className="rounded-2xl h-48 w-full object-cover" />
              <img src="https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=400&q=85" alt="Tipaza" className="rounded-2xl h-48 w-full object-cover mt-8" />
              <img src="https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=400&q=85" alt="Ghardaia" className="rounded-2xl h-48 w-full object-cover -mt-4" />
              <img src="https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400&q=85" alt="Sahara" className="rounded-2xl h-48 w-full object-cover mt-4" />
            </div>
            <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 dark:bg-gray-900/50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">What We Stand For</span>
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2">Our Core Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-shadow"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${v.color.split(" ")[0]}`}>
                  <v.Icon className={`w-5 h-5 ${v.color.split(" ")[1]}`} />
                </div>
                <h3 className="font-black text-gray-900 dark:text-white mb-2">{v.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder / Team */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Leadership</span>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2">Meet the Founder</h2>
        </div>
        {TEAM.map((member) => (
          <motion.div
            key={member.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-3xl p-8 border border-amber-200 dark:border-amber-800/50 text-center"
          >
            <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${member.gradient} flex items-center justify-center text-white text-3xl font-black mx-auto mb-6 shadow-xl shadow-amber-200/50 dark:shadow-amber-900/30`}>
              {member.initials}
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1">{member.name}</h3>
            <p className="text-amber-600 dark:text-amber-400 font-bold text-sm mb-6">{member.role}</p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">{member.bio}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://wa.me/213557303447"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md shadow-green-200/50"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                WhatsApp
              </a>
              <a
                href="tel:+213557303447"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md shadow-blue-200/50"
              >
                <Phone className="w-4 h-4" /> Call Us
              </a>
              <a
                href="mailto:dztour.algeria@gmail.com"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md"
              >
                <Mail className="w-4 h-4" /> Email
              </a>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Timeline */}
      <section className="bg-gray-950 py-24">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Journey</span>
            <h2 className="text-4xl font-black text-white mt-2">Our Story</h2>
          </div>
          <div className="relative">
            <div className="absolute start-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-transparent" />
            {MILESTONES.map((m, i) => (
              <motion.div
                key={m.year}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative flex gap-6 pb-10 last:pb-0"
              >
                <div className="relative z-10 w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-900/40">
                  <span className="text-white font-black text-xs text-center leading-tight">{m.year}</span>
                </div>
                <div className="pt-4">
                  <p className="text-gray-300 leading-relaxed">{m.event}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Awards & Recognition */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { icon: Award, title: "Tourism Innovation", desc: "Algeria's first comprehensive tourism super-app with GPS, bookings & multilingual support", color: "text-amber-500" },
            { icon: Globe, title: "3 Languages", desc: "Full Arabic RTL, French, and English support with automatic browser language detection", color: "text-blue-500" },
            { icon: Shield, title: "Secure & Trusted", desc: "JWT authentication, secure payments via BaridiMob & CCP, verified partner listings", color: "text-emerald-500" },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center p-8 rounded-2xl border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-shadow"
            >
              <item.icon className={`w-10 h-10 ${item.color} mx-auto mb-4`} />
              <h3 className="font-black text-gray-900 dark:text-white mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 py-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 end-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Ready to explore Algeria?</h2>
          <p className="text-white/80 mb-8 text-lg">Join thousands of travelers discovering Algeria's wonders with DzTour.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/" className="px-8 py-3.5 bg-white text-amber-600 rounded-xl font-bold hover:bg-gray-50 transition-all active:scale-95 shadow-lg">
              Explore Now
            </Link>
            <Link href="/contact" className="px-8 py-3.5 bg-white/15 hover:bg-white/25 text-white border border-white/30 rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2">
              Contact Us <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
