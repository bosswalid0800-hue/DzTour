import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import saharaImg from "@assets/algeria-sahara.png";

export default function Register() {
  const { t } = useTranslation();
  const { register } = useApp();
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { setError("Please fill all fields"); return; }
    // Partners get their own dedicated signup flow
    if (form.role === "partner") { navigate("/partner/signup"); return; }
    setLoading(true);
    setError("");
    try {
      await register(form.name, form.email, form.password, "user");
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block w-1/2 relative">
        <img src={saharaImg} alt="Sahara" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-orange-900/60 to-black/50" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-12">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-xl mb-6">
            <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold mb-3">Join DzTour Guide</h2>
          <p className="text-white/75 text-center text-lg leading-relaxed max-w-xs">
            Save your favorite places, write reviews, and plan your Algerian adventure.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-16 bg-white dark:bg-gray-950">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{t("auth.welcomeNew")}</h1>
            <p className="text-gray-500 dark:text-gray-400">{t("auth.registerSub")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: "name", label: t("auth.name"), type: "text", placeholder: "Ahmed Benali" },
              { key: "email", label: t("auth.email"), type: "email", placeholder: "you@example.com" },
              { key: "password", label: t("auth.password"), type: "password", placeholder: "••••••••" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  value={form[field.key as keyof typeof form]}
                  onChange={(e) => update(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Account Type</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "user", label: "Tourist", icon: "🧳", desc: "Explore & book" },
                  { value: "partner", label: "Business", icon: "🏢", desc: "List your services" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => update("role", opt.value)}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      form.role === opt.value
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <div className="text-xl mb-1">{opt.icon}</div>
                    <div className="text-sm font-bold text-gray-900 dark:text-white">{opt.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl font-bold text-base transition-all shadow-md hover:shadow-amber-500/30 active:scale-[0.99]"
            >
              {loading ? t("common.loading") : t("auth.register")}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            {t("auth.registerPrompt")}{" "}
            <Link href="/login" className="text-amber-600 font-semibold hover:underline">
              {t("auth.registerLink")}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
