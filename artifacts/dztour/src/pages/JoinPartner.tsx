import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Hotel, UtensilsCrossed, Compass, Car, Landmark, Target,
  ShoppingBag, Plane, Building2, CheckCircle, X, ArrowRight,
  ArrowLeft, Eye, TrendingUp, Star, PartyPopper,
} from "lucide-react";

const BUSINESS_TYPES = [
  { id: "hotel", Icon: Hotel, color: "text-blue-500", bgColor: "bg-blue-50 dark:bg-blue-900/20" },
  { id: "restaurant", Icon: UtensilsCrossed, color: "text-rose-500", bgColor: "bg-rose-50 dark:bg-rose-900/20" },
  { id: "guide", Icon: Compass, color: "text-emerald-500", bgColor: "bg-emerald-50 dark:bg-emerald-900/20" },
  { id: "car_rental", Icon: Car, color: "text-teal-500", bgColor: "bg-teal-50 dark:bg-teal-900/20" },
  { id: "taxi", Icon: Car, color: "text-yellow-500", bgColor: "bg-yellow-50 dark:bg-yellow-900/20" },
  { id: "attraction", Icon: Landmark, color: "text-amber-500", bgColor: "bg-amber-50 dark:bg-amber-900/20" },
  { id: "activity", Icon: Target, color: "text-purple-500", bgColor: "bg-purple-50 dark:bg-purple-900/20" },
  { id: "shop", Icon: ShoppingBag, color: "text-pink-500", bgColor: "bg-pink-50 dark:bg-pink-900/20" },
  { id: "agency", Icon: Plane, color: "text-indigo-500", bgColor: "bg-indigo-50 dark:bg-indigo-900/20" },
];

const PLANS = [
  {
    id: "free", nameKey: "Starter", price: "Free", period: "",
    color: "border-gray-200 dark:border-gray-700",
    headerColor: "bg-gray-50 dark:bg-gray-800/50",
    isLight: true,
    badge: "",
    features: ["1 listing", "Basic profile page", "Customer reviews", "DzTour map pin", "Email support", "10% booking commission"],
    missing: ["Analytics dashboard", "Priority placement", "Unlimited images", "Partner badge"],
  },
  {
    id: "pro", nameKey: "Professional", price: "2,900", period: "/ month",
    color: "border-amber-400 dark:border-amber-500 ring-2 ring-amber-400/30",
    headerColor: "bg-gradient-to-br from-amber-500 to-orange-500",
    isLight: false,
    badge: "Most Popular",
    features: ["Up to 5 listings", "Enhanced profile", "Customer reviews & responses", "DzTour map pin", "Priority support", "7% booking commission", "Analytics dashboard", "Unlimited images", "Partner badge"],
    missing: ["Featured homepage placement", "Dedicated account manager"],
  },
  {
    id: "enterprise", nameKey: "Enterprise", price: "7,500", period: "/ month",
    color: "border-purple-400 dark:border-purple-500",
    headerColor: "bg-gradient-to-br from-purple-500 to-violet-600",
    isLight: false,
    badge: "Best Value",
    features: ["Unlimited listings", "Premium profile", "Customer reviews & responses", "DzTour map pin", "24/7 dedicated support", "5% booking commission", "Advanced analytics", "Unlimited images", "Verified partner badge", "Featured homepage placement", "Dedicated account manager"],
    missing: [],
  },
];

export default function JoinPartner() {
  const { t } = useTranslation();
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

  const STEPS = [t("join.step1"), t("join.step2"), t("join.step3"), t("join.step4")];

  const BUSINESS_LABELS: Record<string, string> = {
    hotel: t("categories.hotel"),
    restaurant: t("categories.restaurant"),
    guide: t("categories.guide"),
    car_rental: t("categories.transport"),
    taxi: t("nav.transport", "Taxi"),
    attraction: t("categories.attraction"),
    activity: t("categories.activity"),
    shop: t("categories.shop"),
    agency: "Tourism Agency",
  };

  const BUSINESS_DESCS: Record<string, string> = {
    hotel: "List your accommodation",
    restaurant: "Attract more diners",
    guide: "Offer guided tours",
    car_rental: "Rent vehicles to tourists",
    taxi: "Drive tourists around",
    attraction: "Promote your site",
    activity: "Sell experiences",
    shop: "Sell local products",
    agency: "Full tour packages",
  };

  const STATS = [
    { Icon: Eye, stat: "10K+", labelKey: "join.monthlyViews" },
    { Icon: TrendingUp, stat: "35%", labelKey: "join.revenueBoost" },
    { Icon: Star, stat: "4.8", labelKey: "join.partnerRating" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16 pb-20">
      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-14 px-4 relative overflow-hidden">
        <div className="absolute top-0 end-0 w-96 h-96 bg-amber-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 start-0 w-64 h-64 bg-amber-500/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="max-w-3xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/30 mb-5 tracking-widest uppercase">
              <Building2 className="w-3.5 h-3.5" />
              {t("join.badge")}
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
              {t("join.title")}
            </h1>
            <p className="text-gray-400 text-base max-w-xl mx-auto mb-8">
              {t("join.subtitle")}
            </p>
            <div className="grid grid-cols-3 gap-6 max-w-md mx-auto">
              {STATS.map((s) => (
                <div key={s.labelKey} className="text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 mb-2">
                    <s.Icon className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-amber-400">{s.stat}</div>
                  <div className="text-xs text-gray-400">{t(s.labelKey)}</div>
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
                  {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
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
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("join.businessQuestion")}</h2>
              <p className="text-gray-500 text-sm mb-8">{t("join.businessSubtitle")}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BUSINESS_TYPES.map((type) => {
                  const TypeIcon = type.Icon;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setSelectedType(type.id)}
                      className={`p-4 rounded-2xl border-2 text-start transition-all group hover:shadow-md ${
                        selectedType === type.id
                          ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20 shadow-md shadow-amber-100 dark:shadow-amber-900/20"
                          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-amber-300"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl ${type.bgColor} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                        <TypeIcon className={`w-5 h-5 ${type.color}`} />
                      </div>
                      <p className={`font-bold text-sm ${selectedType === type.id ? "text-amber-700 dark:text-amber-400" : "text-gray-900 dark:text-white"}`}>
                        {BUSINESS_LABELS[type.id]}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{BUSINESS_DESCS[type.id]}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 1: Details */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("join.detailsTitle")}</h2>
              <p className="text-gray-500 text-sm mb-8">{t("join.detailsSubtitle")}</p>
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
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("join.planTitle")}</h2>
              <p className="text-gray-500 text-sm mb-8">{t("join.planSubtitle")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`rounded-2xl border-2 overflow-hidden cursor-pointer transition-all hover:shadow-xl ${plan.color} ${
                      selectedPlan === plan.id ? "shadow-lg scale-[1.02]" : ""
                    }`}
                  >
                    <div className={`p-5 ${plan.headerColor} ${plan.isLight ? "text-gray-900 dark:text-white" : "text-white"}`}>
                      {plan.badge && (
                        <span className="inline-block text-xs font-black bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full mb-3 border border-white/30">{plan.badge}</span>
                      )}
                      <h3 className="font-black text-lg">{plan.nameKey}</h3>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-3xl font-black">{plan.price === "Free" ? t("common.free") : plan.price}</span>
                        {plan.price !== "Free" && <span className="text-xs opacity-75">DZD {plan.period}</span>}
                      </div>
                    </div>
                    <div className="p-5 bg-white dark:bg-gray-800">
                      <ul className="space-y-2">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                            <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />{f}
                          </li>
                        ))}
                        {plan.missing.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-gray-400">
                            <X className="w-3.5 h-3.5 mt-0.5 shrink-0" />{f}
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
              <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-amber-200 dark:shadow-amber-900/30">
                <PartyPopper className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">{t("join.successTitle")}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-2 max-w-md mx-auto">
                {t("join.successDesc")}
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400 font-semibold mb-10">
                📧 {form.email || "your@email.com"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                {[
                  { Icon: CheckCircle, title: "Application Review", desc: "Our team reviews your submission (24h)", color: "text-amber-500 bg-amber-50 dark:bg-amber-900/20" },
                  { Icon: Building2, title: "Email Confirmation", desc: "You'll receive access credentials", color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20" },
                  { Icon: TrendingUp, title: "Go Live!", desc: "Your listing goes live on DzTour", color: "text-green-500 bg-green-50 dark:bg-green-900/20" },
                ].map((s) => (
                  <div key={s.title} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                    <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3 mx-auto`}>
                      <s.Icon className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm mb-1">{s.title}</p>
                    <p className="text-xs text-gray-400">{s.desc}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/register" className="px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-all active:scale-95 shadow-md shadow-amber-200 dark:shadow-amber-900/30">
                  {t("join.createAccount")}
                </Link>
                <Link href="/" className="px-7 py-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold transition-all hover:border-gray-300 active:scale-95">
                  {t("join.backHome")}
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
                className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm transition-all"
              >
                <ArrowLeft className="w-4 h-4" /> {t("join.back")}
              </button>
            )}
            <button
              onClick={() => {
                if (step === 2) handleSubmit({ preventDefault: () => {} } as React.FormEvent);
                else setStep((s) => s + 1);
              }}
              disabled={!canProceed()}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md shadow-amber-200 dark:shadow-amber-900/30"
            >
              {step === 2 ? t("join.submit") : t("join.continue")}
              {step < 2 && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        )}

        {/* Already have an account */}
        {step < 3 && (
          <p className="text-center text-sm text-gray-400 mt-6">
            {t("join.alreadyPartner")}{" "}
            <Link href="/login" className="text-amber-600 dark:text-amber-400 font-bold hover:underline">{t("join.signInHere")}</Link>
          </p>
        )}
      </div>
    </div>
  );
}
