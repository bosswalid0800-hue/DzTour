import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { api } from "@/lib/api";
import {
  Upload, CheckCircle2, ChevronRight, ChevronLeft,
  Building2, Phone, MapPin, FileText, Star, AlertCircle,
} from "lucide-react";

const CATEGORIES = [
  { value: "Hotel", label: "Hotel", icon: "🏨" },
  { value: "Restaurant", label: "Restaurant", icon: "🍽️" },
  { value: "Taxi", label: "Taxi", icon: "🚕" },
  { value: "Tourism Guide", label: "Tourism Guide", icon: "🧭" },
  { value: "Car Rental", label: "Car Rental", icon: "🚗" },
  { value: "Phone Shop", label: "Phone Shop", icon: "📱" },
  { value: "Handmade Products", label: "Handmade Products", icon: "🧶" },
  { value: "Electronics", label: "Electronics", icon: "💻" },
  { value: "Cafe", label: "Cafe", icon: "☕" },
  { value: "Other", label: "Other", icon: "🏪" },
];

const ALGERIAN_CITIES = [
  "Algiers", "Oran", "Constantine", "Annaba", "Blida", "Batna", "Sétif",
  "Sidi Bel Abbès", "Biskra", "Tébessa", "El Oued", "Skikda", "Béjaïa",
  "Tiaret", "Tlemcen", "Ouargla", "Béchar", "Mostaganem", "Bordj Bou Arréridj",
  "Chlef", "Médéa", "Tizi Ouzou", "Jijel", "Laghouat", "Ghardaïa",
  "Tamanrasset", "Djanet", "Other",
];

export default function PartnerSignup() {
  const { register } = useApp();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const [uploadedLogoUrl, setUploadedLogoUrl] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [account, setAccount] = useState({ name: "", email: "", password: "", confirm: "" });
  const [biz, setBiz] = useState({
    business_name: "", category: "", phone: "", whatsapp: "",
    city: "", address: "", description: "",
    website: "", working_hours: "", price_range: "",
  });

  const updateAccount = (k: string, v: string) => setAccount((a) => ({ ...a, [k]: v }));
  const updateBiz = (k: string, v: string) => setBiz((b) => ({ ...b, [k]: v }));

  const handleLogoUpload = async (file: File) => {
    setLogoPreview(URL.createObjectURL(file));
    setUploadingLogo(true);
    try {
      const result = await api.sb.upload(file, "logos");
      setUploadedLogoUrl(result.url);
    } catch {
      setError("Logo upload failed — you can continue without it.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!account.name.trim()) { setError("Full name is required"); return; }
    if (!account.email.trim()) { setError("Email address is required"); return; }
    if (account.password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (account.password !== account.confirm) { setError("Passwords do not match"); return; }
    setStep(2);
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!biz.business_name.trim()) { setError("Business name is required"); return; }
    if (!biz.category) { setError("Please select a business category"); return; }
    if (!biz.phone.trim()) { setError("Phone number is required"); return; }
    if (!biz.city) { setError("Please select your city"); return; }

    setLoading(true);
    try {
      const partnerData: Record<string, string> = {
        business_name: biz.business_name.trim(),
        category:      biz.category,
        phone:         biz.phone.trim(),
        whatsapp:      (biz.whatsapp || biz.phone).trim(),
        city:          biz.city,
        address:       biz.address.trim(),
        description:   biz.description.trim(),
      };
      if (biz.website.trim())       partnerData.website       = biz.website.trim();
      if (biz.working_hours.trim()) partnerData.working_hours = biz.working_hours.trim();
      if (biz.price_range.trim())   partnerData.price_range   = biz.price_range.trim();
      if (uploadedLogoUrl)          partnerData.logo           = uploadedLogoUrl;

      // Single atomic call: creates user in local DB + Supabase profiles + partners table
      await register(account.name.trim(), account.email.trim(), account.password, "partner", partnerData);

      // Redirect immediately to Partner Dashboard — session is live
      navigate("/partner");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      if (msg.includes("already registered") || msg.includes("409")) {
        setError("This email is already registered. Please sign in or use a different email.");
      } else if (msg.includes("Invalid input")) {
        setError("Please check all fields and try again.");
      } else {
        setError(msg || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 rounded-full px-4 py-1.5 text-amber-400 text-sm font-semibold mb-4">
            <Star size={14} className="fill-amber-400" /> Partner Program
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2">Join DzTour as a Partner</h1>
          <p className="text-white/60">Reach thousands of tourists across Algeria</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[{ n: 1, label: "Account" }, { n: 2, label: "Business" }].map((s, i) => (
            <div key={s.n} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                step >= s.n ? "bg-amber-500 text-white" : "bg-white/10 text-white/40"
              }`}>
                <span className="w-5 h-5 flex items-center justify-center rounded-full bg-white/20 text-xs">
                  {step > s.n ? "✓" : s.n}
                </span>
                {s.label}
              </div>
              {i < 1 && <div className={`w-8 h-0.5 ${step > s.n ? "bg-amber-500" : "bg-white/20"}`} />}
            </div>
          ))}
        </div>

        {/* Card */}
        <motion.div
          className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AnimatePresence mode="wait" custom={1}>

            {/* ─── Step 1: Account ─── */}
            {step === 1 && (
              <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit"
                custom={1} transition={{ duration: 0.3 }} className="p-8">

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                    <Building2 size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create Your Account</h2>
                    <p className="text-sm text-gray-500">Your personal login credentials</p>
                  </div>
                </div>

                <form onSubmit={handleStep1} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Full Name *</label>
                    <input
                      value={account.name}
                      onChange={(e) => updateAccount("name", e.target.value)}
                      placeholder="Ahmed Benali"
                      autoComplete="name"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      value={account.email}
                      onChange={(e) => updateAccount("email", e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Password * <span className="text-gray-400 font-normal">(min 8 chars)</span>
                      </label>
                      <input
                        type="password"
                        value={account.password}
                        onChange={(e) => updateAccount("password", e.target.value)}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password *</label>
                      <input
                        type="password"
                        value={account.confirm}
                        onChange={(e) => updateAccount("confirm", e.target.value)}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl border border-red-200 dark:border-red-800">
                      <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                      {error}
                    </motion.div>
                  )}

                  <button type="submit"
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/25">
                    Continue to Business Profile <ChevronRight size={18} />
                  </button>

                  <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                    Already have an account?{" "}
                    <Link href="/login" className="text-amber-600 font-semibold hover:underline">Sign in</Link>
                  </p>
                </form>
              </motion.div>
            )}

            {/* ─── Step 2: Business Profile ─── */}
            {step === 2 && (
              <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit"
                custom={1} transition={{ duration: 0.3 }} className="p-8">

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                    <FileText size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Business Details</h2>
                    <p className="text-sm text-gray-500">Tell customers about your business</p>
                  </div>
                </div>

                <form onSubmit={handleStep2} className="space-y-5">
                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Business Logo <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <input ref={logoInputRef} type="file" accept="image/*" className="hidden"
                      onChange={(e) => { if (e.target.files?.[0]) handleLogoUpload(e.target.files[0]); }} />
                    <div className="flex items-center gap-4">
                      {logoPreview ? (
                        <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-300 flex-shrink-0">
                          <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                          {uploadingLogo && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            </div>
                          )}
                          {uploadedLogoUrl && (
                            <div className="absolute bottom-1 right-1 bg-green-500 rounded-full p-0.5">
                              <CheckCircle2 size={10} className="text-white" />
                            </div>
                          )}
                        </div>
                      ) : (
                        <button type="button" onClick={() => logoInputRef.current?.click()}
                          className="w-20 h-20 flex-shrink-0 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 transition-all">
                          <Upload size={20} />
                          <span className="text-xs mt-1">Logo</span>
                        </button>
                      )}
                      <div>
                        <button type="button" onClick={() => logoInputRef.current?.click()}
                          className="text-sm text-amber-600 font-semibold hover:underline">
                          {logoPreview ? "Change logo" : "Upload logo"}
                        </button>
                        <p className="text-xs text-gray-400 mt-0.5">JPG, PNG, WebP • Max 5MB</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Business Name */}
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Business Name *</label>
                      <input
                        value={biz.business_name}
                        onChange={(e) => updateBiz("business_name", e.target.value)}
                        placeholder="My Hotel Name"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* Category */}
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Business Category *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {CATEGORIES.map((cat) => (
                          <button key={cat.value} type="button"
                            onClick={() => updateBiz("category", cat.value)}
                            className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                              biz.category === cat.value
                                ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                                : "border-gray-200 dark:border-gray-700 hover:border-amber-300"
                            }`}>
                            <div className="text-xl mb-0.5">{cat.icon}</div>
                            <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 leading-tight">{cat.label}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        <Phone size={13} className="inline mr-1" /> Phone *
                      </label>
                      <input
                        value={biz.phone}
                        onChange={(e) => updateBiz("phone", e.target.value)}
                        placeholder="+213 55 000 0000"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* WhatsApp */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">WhatsApp</label>
                      <input
                        value={biz.whatsapp}
                        onChange={(e) => updateBiz("whatsapp", e.target.value)}
                        placeholder="+213 55 000 0000"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        <MapPin size={13} className="inline mr-1" /> City *
                      </label>
                      <select
                        value={biz.city}
                        onChange={(e) => updateBiz("city", e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all">
                        <option value="">Select city…</option>
                        {ALGERIAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Address</label>
                      <input
                        value={biz.address}
                        onChange={(e) => updateBiz("address", e.target.value)}
                        placeholder="12 Rue Didouche Mourad"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* Website / Social */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Website / Social Media</label>
                      <input
                        value={biz.website}
                        onChange={(e) => updateBiz("website", e.target.value)}
                        placeholder="https://yoursite.com or @instagramhandle"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* Working Hours */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Working Hours</label>
                      <input
                        value={biz.working_hours}
                        onChange={(e) => updateBiz("working_hours", e.target.value)}
                        placeholder="Mon–Fri 8:00–20:00, Sat–Sun 9:00–18:00"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* Price Range */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Price Range</label>
                      <input
                        value={biz.price_range}
                        onChange={(e) => updateBiz("price_range", e.target.value)}
                        placeholder="e.g. 2,000 – 15,000 DZD"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                      />
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                      <textarea
                        value={biz.description}
                        onChange={(e) => updateBiz("description", e.target.value)}
                        placeholder="Tell tourists about your business, services, and what makes you unique..."
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all resize-none"
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl border border-red-200 dark:border-red-800">
                      <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <div className="flex gap-3">
                    <button type="button" onClick={() => { setStep(1); setError(""); }}
                      className="px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-semibold flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                      <ChevronLeft size={16} /> Back
                    </button>
                    <button type="submit" disabled={loading}
                      className="flex-1 py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 disabled:cursor-not-allowed text-white rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/25">
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Creating your account…
                        </>
                      ) : (
                        <>Complete Registration <ChevronRight size={18} /></>
                      )}
                    </button>
                  </div>

                  {/* What's created */}
                  <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/40 rounded-xl p-3 text-xs text-amber-700 dark:text-amber-400 space-y-1">
                    <p className="font-semibold mb-1">What happens when you submit:</p>
                    <p>✅ Partner account created &amp; signed in automatically</p>
                    <p>✅ Business profile saved to Supabase database</p>
                    <p>⏳ Profile goes to <strong>Pending</strong> — approved by admin within 24h</p>
                    <p>🚀 You're redirected to your Partner Dashboard immediately</p>
                  </div>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>

        {step === 1 && (
          <p className="text-center text-white/50 text-sm mt-6">
            Want to explore first?{" "}
            <Link href="/register" className="text-amber-400 hover:underline font-semibold">Create a tourist account</Link>
          </p>
        )}
      </div>
    </div>
  );
}
