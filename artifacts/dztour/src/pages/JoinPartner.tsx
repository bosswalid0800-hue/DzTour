import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

const BUSINESS_TYPES = [
  { id: "hotel", icon: "🏨", label: "Hotel / Airbnb", desc: "List your accommodation" },
  { id: "restaurant", icon: "🍽️", label: "Restaurant / Café", desc: "Attract more diners" },
  { id: "guide", icon: "🧭", label: "Tourist Guide", desc: "Offer guided tours" },
  { id: "car_rental", icon: "🚗", label: "Car Rental", desc: "Rent vehicles to tourists" },
  { id: "taxi", icon: "🚕", label: "Taxi Service", desc: "Drive tourists around" },
  { id: "attraction", icon: "🏛️", label: "Attraction / Site", desc: "Promote your site" },
  { id: "activity", icon: "🎯", label: "Activities / Events", desc: "Sell experiences" },
  { id: "shop", icon: "🛍️", label: "Shop / Artisan", desc: "Sell local products" },
  { id: "agency", icon: "✈️", label: "Tourism Agency", desc: "Full tour packages" },
];

const PLANS = [
  {
    id: "free", name: "Starter", price: "Free", period: "",
    color: "border-gray-200 dark:border-gray-700",
    headerColor: "bg-gray-50 dark:bg-gray-800/50",
    badge: "",
    features: [
      "1 listing", "Basic profile page", "Customer reviews",
      "DzTour map pin", "Email support", "10% booking commission",
    ],
    missing: ["Analytics dashboard", "Priority placement", "Unlimited images", "Partner badge"],
  },
  {
    id: "pro", name: "Professional", price: "2,900", period: "/ month",
    color: "border-amber-400 dark:border-amber-500 ring-2 ring-amber-400/30",
    headerColor: "bg-gradient-to-br from-amber-500 to-orange-500",
    badge: "Most Popular",
    features: [
      "Up to 5 listings", "Enhanced profile", "Customer reviews & responses",
      "DzTour map pin", "Priority support", "7% booking commission",
      "Analytics dashboard", "Unlimited images", "Partner badge",
    ],
    missing: ["Featured homepage placement", "Dedicated account manager"],
  },
  {
    id: "enterprise", name: "Enterprise", price: "7,500", period: "/ month",
    color: "border-purple-400 dark:border-purple-500",
    headerColor: "bg-gradient-to-br from-purple-500 to-violet-600",
    badge: "Best Value",
    features: [
      "Unlimited listings", "Premium profile", "Customer reviews & responses",
      "DzTour map pin", "24/7 dedicated support", "5% booking commission",
      "Advanced analytics", "Unlimited images", "Verified partner badge",
      "Featured homepage placement", "Dedicated account manager",
    ],
    missing: [],
  },
];

const STEPS = ["Business Type", "Your Details", "Choose Plan", "Complete"];

export default function JoinPartner() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState(0);
  const [selectedType, setSelectedType] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("pro");
  const [form, setForm] = useState({
    businessName: "", ownerName: "", email: "", phone: "",
    city: "", address: "", website: "", description: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setStep(3);
  };

  const canProceed = () => {
    if (step === 0) return selectedType !== "";
    if (step === 1) return form.businessName && form.email && form.ownerName;
    if (step === 2) return selectedPlan !== "";
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16 pb-20">
      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-14 px-4 relative overflow-hidden">
        <div className="absolute top-0 end-0 w-96 h-96 bg-amber-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 start-0 w-64 h-64 bg-amber-500/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="max-w-3xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/30 mb-5 tracking-widest uppercase">
              🚀 Partner Program
            </span>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
              Grow Your Business<br />with DzTour
            </h1>
            <p className="text-gray-400 text-base max-w-xl mx-auto mb-8">
              Join Algeria's leading tourism platform. Connect with thousands of tourists and grow your revenue — hotels, restaurants, guides, and more.
            </p>
            <div className="grid grid-cols-3 gap-6 max-w-md mx-auto">
              {[
                { icon: "👁️", stat: "10K+", label: "Monthly views" },
                { icon: "📈", stat: "35%", label: "Revenue boost" },
                { icon: "⭐", stat: "4.8", label: "Partner rating" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-xl mb-1">{s.icon}</div>
                  <div className="text-2xl font-black text-amber-400">{s.stat}</div>
                  <div className="text-xs text-gray-400">{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Progress */}
        {step < 3 && (
          <div className="flex items-center gap-2 mb-10">
            {STEPS.slice(0, 3).map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0 transition-all ${
                  i < step ? "bg-amber-500 text-white" :
                  i === step ? "bg-amber-500 text-white ring-4 ring-amber-200 dark:ring-amber-900/50" :
                  "bg-gray-200 dark:bg-gray-700 text-gray-500"
                }`}>
                  {i < step ? "✓" : i + 1}
                </div>
                <span className={`text-xs font-semibold hidden sm:block ${i === step ? "text-amber-600 dark:text-amber-400" : "text-gray-400"}`}>{s}</span>
                {i < 2 && <div className={`h-0.5 flex-1 rounded transition-all ${i < step ? "bg-amber-500" : "bg-gray-200 dark:bg-gray-700"}`} />}
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 0: Business Type */}
          {step === 0 && (
            <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">What type of business do you run?</h2>
              <p className="text-gray-500 text-sm mb-8">Choose the category that best describes your business</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BUSINESS_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`p-4 rounded-2xl border-2 text-start transition-all group hover:shadow-md ${
                      selectedType === type.id
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20 shadow-md shadow-amber-100 dark:shadow-amber-900/20"
                        : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-amber-300"
                    }`}
                  >
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{type.icon}</div>
                    <p className={`font-bold text-sm ${selectedType === type.id ? "text-amber-700 dark:text-amber-400" : "text-gray-900 dark:text-white"}`}>{type.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{type.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 1: Details */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Tell us about your business</h2>
              <p className="text-gray-500 text-sm mb-8">We'll use this information to set up your partner profile</p>
              <form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: "businessName", label: "Business Name *", placeholder: "e.g. El Djazair Grand Hotel" },
                    { key: "ownerName", label: "Owner / Contact Name *", placeholder: "Your full name" },
                    { key: "email", label: "Email Address *", placeholder: "you@business.dz", type: "email" },
                    { key: "phone", label: "Phone Number", placeholder: "+213 21 000 000" },
                    { key: "city", label: "City", placeholder: "e.g. Algiers" },
                    { key: "website", label: "Website (optional)", placeholder: "https://..." },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">{f.label}</label>
                      <input
                        type={f.type ?? "text"}
                        value={form[f.key as keyof typeof form]}
                        onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                        placeholder={f.placeholder}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm transition-shadow"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Business Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your business and what makes it special..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm resize-none transition-shadow"
                  />
                </div>
              </form>
            </motion.div>
          )}

          {/* STEP 2: Plan */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Choose your plan</h2>
              <p className="text-gray-500 text-sm mb-8">Start free or unlock more features with a paid plan</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`rounded-2xl border-2 overflow-hidden cursor-pointer transition-all hover:shadow-xl ${plan.color} ${
                      selectedPlan === plan.id ? "shadow-lg scale-[1.02]" : ""
                    }`}
                  >
                    <div className={`p-5 ${plan.headerColor} ${plan.id !== "free" ? "text-white" : "text-gray-900 dark:text-white"}`}>
                      {plan.badge && (
                        <span className="inline-block text-xs font-black bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full mb-3 border border-white/30">{plan.badge}</span>
                      )}
                      <h3 className="font-black text-lg">{plan.name}</h3>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-3xl font-black">{plan.price === "Free" ? "Free" : plan.price}</span>
                        {plan.price !== "Free" && <span className="text-xs opacity-75">DZD {plan.period}</span>}
                      </div>
                    </div>
                    <div className="p-5 bg-white dark:bg-gray-800">
                      <ul className="space-y-2">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                            <span className="text-green-500 font-bold mt-0.5 shrink-0">✓</span>{f}
                          </li>
                        ))}
                        {plan.missing.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-gray-400">
                            <span className="font-bold mt-0.5 shrink-0">✗</span>{f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 3: Success */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-10"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-5xl mx-auto mb-6 shadow-2xl shadow-amber-200 dark:shadow-amber-900/30">
                🎉
              </div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">Welcome to DzTour!</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-2 max-w-md mx-auto">
                Your partner application has been submitted. Our team will review it and contact you within 24 hours.
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400 font-semibold mb-10">
                📧 Confirmation sent to {form.email || "your email"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                {[
                  { icon: "📋", title: "Application Review", desc: "Our team reviews your submission (24h)" },
                  { icon: "📧", title: "Email Confirmation", desc: "You'll receive access credentials" },
                  { icon: "🚀", title: "Go Live!", desc: "Your listing goes live on DzTour" },
                ].map((step) => (
                  <div key={step.title} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                    <div className="text-3xl mb-2">{step.icon}</div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm mb-1">{step.title}</p>
                    <p className="text-xs text-gray-400">{step.desc}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/register" className="px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-all active:scale-95">
                  Create Your Account
                </Link>
                <Link href="/" className="px-7 py-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold transition-all hover:border-gray-300 active:scale-95">
                  Back to Home
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        {step < 3 && (
          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm transition-all"
              >
                ← Back
              </button>
            )}
            <button
              onClick={() => {
                if (step === 2) handleSubmit({ preventDefault: () => {} } as React.FormEvent);
                else setStep((s) => s + 1);
              }}
              disabled={!canProceed()}
              className="flex-1 py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md shadow-amber-200 dark:shadow-amber-900/30"
            >
              {step === 2 ? "🚀 Submit Application" : "Continue →"}
            </button>
          </div>
        )}

        {/* Already have an account */}
        {step < 3 && (
          <p className="text-center text-sm text-gray-400 mt-6">
            Already a partner?{" "}
            <Link href="/login" className="text-amber-600 dark:text-amber-400 font-bold hover:underline">Sign in here</Link>
          </p>
        )}
      </div>
    </div>
  );
}
