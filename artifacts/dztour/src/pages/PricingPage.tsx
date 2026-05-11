import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  Check, X, Zap, Crown, Building2, Star,
  Phone, Mail, Shield, CreditCard, QrCode,
  ChevronRight, HelpCircle,
} from "lucide-react";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    nameAr: "مجاني",
    badge: null,
    price: 0,
    priceDZD: "Free",
    period: "",
    desc: "Perfect for small businesses getting started on DzTour.",
    color: "border-gray-200 dark:border-gray-700",
    headerBg: "bg-gray-50 dark:bg-gray-900",
    btn: "bg-gray-800 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white",
    features: [
      { text: "1 Listing", included: true },
      { text: "Basic profile page", included: true },
      { text: "Customer reviews", included: true },
      { text: "GPS location pin", included: true },
      { text: "Featured placement", included: false },
      { text: "Analytics dashboard", included: false },
      { text: "Priority support", included: false },
      { text: "Booking management", included: false },
      { text: "Photo gallery (up to 5)", included: false },
      { text: "WhatsApp button", included: false },
    ],
  },
  {
    id: "standard",
    name: "Standard",
    nameAr: "قياسي",
    badge: "Most Popular",
    price: 2900,
    priceDZD: "2,900 DZD",
    period: "/month",
    desc: "Everything growing businesses need to attract more clients.",
    color: "border-amber-400 dark:border-amber-500",
    headerBg: "bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20",
    btn: "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-200/50 dark:shadow-amber-900/30",
    features: [
      { text: "Up to 5 Listings", included: true },
      { text: "Professional profile page", included: true },
      { text: "Customer reviews + replies", included: true },
      { text: "GPS location + directions", included: true },
      { text: "Featured placement", included: true },
      { text: "Analytics dashboard", included: true },
      { text: "Email support", included: true },
      { text: "Basic booking management", included: true },
      { text: "Photo gallery (up to 20)", included: true },
      { text: "WhatsApp button", included: false },
    ],
  },
  {
    id: "premium",
    name: "Premium",
    nameAr: "مميز",
    badge: "Best Value",
    price: 5900,
    priceDZD: "5,900 DZD",
    period: "/month",
    desc: "Maximum visibility and complete tools for serious tourism businesses.",
    color: "border-purple-400 dark:border-purple-500",
    headerBg: "bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20",
    btn: "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg shadow-purple-200/50 dark:shadow-purple-900/30",
    features: [
      { text: "Unlimited Listings", included: true },
      { text: "Premium verified badge", included: true },
      { text: "Customer reviews + replies", included: true },
      { text: "GPS location + directions", included: true },
      { text: "Top-of-page featured placement", included: true },
      { text: "Advanced analytics + reports", included: true },
      { text: "Priority WhatsApp support", included: true },
      { text: "Full booking management", included: true },
      { text: "Unlimited photo gallery", included: true },
      { text: "WhatsApp booking button", included: true },
    ],
  },
];

const PAYMENT_METHODS = [
  {
    name: "BaridiMob",
    desc: "Algeria Post mobile payment via CCP account. Scan QR or transfer to our account.",
    icon: "🏦",
    color: "bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800",
    steps: ["Select BaridiMob in checkout", "Scan the QR code or transfer to CCP", "Send payment proof via WhatsApp", "Account activated within 24h"],
  },
  {
    name: "CCP Transfer",
    desc: "Direct CCP (Postal Chèque) transfer. Confirmation within 1-2 business days.",
    icon: "📮",
    color: "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800",
    steps: ["Get our CCP account number via email", "Complete the transfer at your post office", "Email transfer receipt to us", "Account activated within 48h"],
  },
  {
    name: "Online (Coming Soon)",
    desc: "Credit/debit card payments via secure international gateway — launching Q3 2026.",
    icon: "💳",
    color: "bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800",
    steps: ["Coming Q3 2026", "Visa, Mastercard, CIB", "Instant activation", "Secure SSL payment"],
  },
];

const FAQ = [
  { q: "How do I activate my subscription?", a: "After payment, send your payment proof via WhatsApp or email. Your account will be activated within 24 hours." },
  { q: "Can I upgrade or downgrade my plan?", a: "Yes, you can change your plan at any time. Contact us via WhatsApp or email and we'll adjust your plan immediately." },
  { q: "Is there an annual discount?", a: "Yes! Pay annually and get 2 months free — effectively a 17% discount. Contact us to arrange annual billing." },
  { q: "What happens if I don't renew?", a: "Your listings remain visible but are no longer featured. You have 30 days to renew before listings are temporarily hidden." },
  { q: "Do you offer a free trial?", a: "The Starter plan is permanently free. For Standard or Premium, contact us for a 7-day trial period." },
];

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 pt-16">

      {/* Hero */}
      <section className="relative py-24 bg-gradient-to-br from-gray-950 to-gray-900 overflow-hidden">
        <div className="absolute top-0 -start-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -end-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-6">
              <Building2 className="w-3.5 h-3.5" /> Partner Plans
            </div>
            <h1 className="text-5xl font-black text-white mb-4">
              Grow your business with <span className="text-amber-400">DzTour</span>
            </h1>
            <p className="text-gray-300 text-lg mb-8">
              Join 200+ Algerian hotels, restaurants, and tourism businesses already on our platform.
              Simple pricing, no hidden fees.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-gray-400 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2">
              <Shield className="w-3.5 h-3.5 text-green-400" />
              <span>Payment via <strong className="text-white">BaridiMob</strong> or <strong className="text-white">CCP</strong> — managed securely by admin</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Plans */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12 }}
              className={`relative rounded-3xl border-2 ${plan.color} overflow-hidden shadow-sm hover:shadow-xl transition-shadow`}
            >
              {plan.badge && (
                <div className="absolute top-4 end-4">
                  <span className="px-2.5 py-1 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase tracking-wider shadow-md">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className={`${plan.headerBg} px-7 py-7 border-b border-gray-100 dark:border-gray-800`}>
                <p className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">{plan.name}</p>
                <div className="flex items-end gap-1 mb-2">
                  <span className="text-4xl font-black text-gray-900 dark:text-white">{plan.priceDZD}</span>
                  {plan.period && <span className="text-gray-400 text-sm mb-1">{plan.period}</span>}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{plan.desc}</p>
              </div>

              <div className="px-7 py-6">
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f.text} className="flex items-center gap-3 text-sm">
                      {f.included
                        ? <Check className="w-4 h-4 text-green-500 shrink-0" />
                        : <X className="w-4 h-4 text-gray-300 dark:text-gray-600 shrink-0" />
                      }
                      <span className={f.included ? "text-gray-700 dark:text-gray-300" : "text-gray-400 dark:text-gray-600"}>{f.text}</span>
                    </li>
                  ))}
                </ul>

                {plan.id === "starter" ? (
                  <Link href="/join" className={`flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95 ${plan.btn}`}>
                    Get Started Free
                  </Link>
                ) : (
                  <a
                    href="https://wa.me/213557303447?text=Hello%2C%20I%20want%20to%20subscribe%20to%20the%20DzTour%20"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95 ${plan.btn}`}
                  >
                    <Zap className="w-4 h-4" />
                    Subscribe via WhatsApp
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Annual billing available — <strong>2 months free</strong>. Contact us for custom enterprise plans.
        </p>
      </section>

      {/* What Partners Get */}
      <section className="bg-gray-50 dark:bg-gray-900/50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Why DzTour</span>
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2 mb-4">Why partner with us?</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Access Algeria's fastest-growing tourism platform and reach thousands of active travelers every month.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Star, title: "Increased Visibility", desc: "Get found by thousands of travelers searching across Algeria", color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: Crown, title: "Verified Badge", desc: "Build trust with the official DzTour partner verification mark", color: "text-purple-500", bg: "bg-purple-500/10" },
              { icon: CreditCard, title: "Booking Management", desc: "Handle all reservations from one clean dashboard", color: "text-blue-500", bg: "bg-blue-500/10" },
              { icon: Shield, title: "Admin Support", desc: "Dedicated partner support via WhatsApp from our team", color: "text-green-500", bg: "bg-green-500/10" },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 text-center hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center mx-auto mb-4`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                </div>
                <h3 className="font-black text-gray-900 dark:text-white mb-1.5 text-sm">{item.title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Methods */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Payments</span>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2 mb-4">How to Pay</h2>
          <p className="text-gray-500 dark:text-gray-400">All payments are processed securely and verified by our admin team.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {PAYMENT_METHODS.map((pm, i) => (
            <motion.div
              key={pm.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-6 border ${pm.color}`}
            >
              <div className="text-3xl mb-3">{pm.icon}</div>
              <h3 className="font-black text-gray-900 dark:text-white mb-2">{pm.name}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">{pm.desc}</p>
              <ol className="space-y-2">
                {pm.steps.map((step, j) => (
                  <li key={j} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                    <span className="w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">{j + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 p-5 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row items-center gap-4">
          <QrCode className="w-8 h-8 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <p className="font-bold text-amber-800 dark:text-amber-300 text-sm">QR Code Payments</p>
            <p className="text-xs text-amber-700 dark:text-amber-400">After selecting your plan, you'll receive a BaridiMob QR code via WhatsApp or email. Scan it directly with the BaridiMob app for instant payment.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 dark:bg-gray-900/50 py-20">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">FAQ</span>
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-start gap-3"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="font-bold text-gray-900 dark:text-white text-sm">{item.q}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform shrink-0 ${openFaq === i ? "rotate-90" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-3">
                    {item.a}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-gradient-to-r from-amber-500 to-orange-500 py-20">
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Ready to grow your business?</h2>
          <p className="text-white/80 mb-8">Join DzTour today and reach thousands of travelers exploring Algeria.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="https://wa.me/213557303447?text=Hello%2C%20I%20want%20to%20become%20a%20DzTour%20partner"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-amber-600 rounded-xl font-bold hover:bg-gray-50 transition-all active:scale-95 shadow-lg"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-green-500">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              Start on WhatsApp
            </a>
            <a
              href="mailto:dztour.algeria@gmail.com?subject=Partner%20Subscription%20Inquiry"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/15 hover:bg-white/25 text-white border border-white/30 rounded-xl font-bold transition-all active:scale-95"
            >
              <Mail className="w-4 h-4" />
              Email Us
            </a>
          </div>
          <p className="text-white/60 text-xs mt-6">
            Questions? Call us: <a href="tel:+213557303447" className="text-white font-bold hover:underline">+213 557 303 447</a>
          </p>
        </div>
      </section>

    </div>
  );
}
