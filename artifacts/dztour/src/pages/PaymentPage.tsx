import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Shield, Copy, Check, CreditCard, Building2, Send,
  MessageCircle, ChevronRight, Lock, Globe, Zap,
  CheckCircle, Clock, XCircle, AlertCircle, ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "@/context/AppContext";

/* ─── Payment Constants ─────────────────────────────────────── */

const CCP_ACCOUNT = "00799999001665951150";

const BANK = {
  holder: "Khaled Walid Salmi",
  name: "Clear Junction Limited",
  account: "40301601",
  iban: "GB41CLJU04130740301601",
  swift: "CLJUGB21XXX",
  sort: "041307",
  address: "4th Floor Imperial House, 15 Kingsway, London, WC2B 6UN",
  currency: "EUR",
};

const PLANS = [
  { id: "starter", name: "Starter", nameAr: "مجاني", nameFr: "Starter", price: 0, currency: "DZD", color: "from-gray-400 to-gray-500" },
  { id: "standard", name: "Standard", nameAr: "قياسي", nameFr: "Standard", price: 2900, currency: "DZD", color: "from-amber-400 to-orange-500" },
  { id: "premium", name: "Premium", nameAr: "بريميوم", nameFr: "Premium", price: 5900, currency: "DZD", color: "from-violet-500 to-purple-600" },
];

const METHODS = [
  { id: "baridimob", label: "BaridiMob", labelAr: "بريدي موب", icon: "📱", color: "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400" },
  { id: "ccp", label: "CCP", labelAr: "حساب بريدي جاري", icon: "🏦", color: "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400" },
  { id: "edahabia", label: "Edahabia", labelAr: "الذهبية", icon: "💳", color: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400" },
  { id: "bank_transfer", label: "Bank Transfer", labelAr: "تحويل بنكي دولي", icon: "🌍", color: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400" },
];

const STATUS_CONFIG = {
  pending: { icon: Clock, color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30", label: "Pending Review", labelAr: "قيد المراجعة", labelFr: "En attente" },
  confirmed: { icon: CheckCircle, color: "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30", label: "Confirmed", labelAr: "مؤكد", labelFr: "Confirmé" },
  rejected: { icon: XCircle, color: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30", label: "Rejected", labelAr: "مرفوض", labelFr: "Refusé" },
};

/* ─── Copy button ────────────────────────────────────────────── */

function CopyBtn({ value, className = "" }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={copy}
      title="Copy"
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
        copied
          ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"
          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
      } ${className}`}
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function BankRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-gray-700/50 last:border-0">
      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium w-28 shrink-0">{label}</span>
      <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
        <span className="text-sm font-mono font-bold text-gray-900 dark:text-white truncate">{value}</span>
        <CopyBtn value={value} />
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */

export default function PaymentPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const { user, token } = useApp();

  const [activeMethod, setActiveMethod] = useState<"local" | "international">("local");
  const [selectedPlan, setSelectedPlan] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("baridimob");
  const [form, setForm] = useState({ name: user?.name ?? "", email: user?.email ?? "", transactionRef: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [myPayments, setMyPayments] = useState<any[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [showMyPayments, setShowMyPayments] = useState(false);

  const plan = PLANS.find((p) => p.id === selectedPlan)!;
  const getPlanName = (p: typeof PLANS[0]) => lang === "ar" ? p.nameAr : lang === "fr" ? p.nameFr : p.name;

  const loadMyPayments = async () => {
    if (!token) return;
    setLoadingPayments(true);
    try {
      const res = await api.payments.list();
      setMyPayments(res);
      setShowMyPayments(true);
    } catch {}
    setLoadingPayments(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.transactionRef.trim()) { setError("Please enter your transaction reference."); return; }
    if (!form.name.trim() || !form.email.trim()) { setError("Please enter your name and email."); return; }
    setSubmitting(true);
    setError("");
    try {
      await api.payments.submit({
        name: form.name,
        email: form.email,
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency,
        method: activeMethod === "international" ? "bank_transfer" : paymentMethod,
        transactionRef: form.transactionRef,
        notes: form.notes,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message ?? "Submission failed. Please try again.");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">

      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-blue-900 to-violet-900 py-20 px-4">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full border border-white/30"
              style={{ width: `${(i + 1) * 120}px`, height: `${(i + 1) * 120}px`, top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
          ))}
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full text-white/90 text-xs font-bold mb-6">
              <Lock className="w-3.5 h-3.5" />
              {lang === "ar" ? "دفع آمن ومحمي" : lang === "fr" ? "Paiement sécurisé" : "Secure Payment Portal"}
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
              {lang === "ar" ? "ادفع واشترك" : lang === "fr" ? "Paiement & Abonnement" : "Payment & Subscription"}
            </h1>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto">
              {lang === "ar"
                ? "اختر خطة اشتراكك وأكمل عملية الدفع بأمان عبر بريدي موب، CCP، الذهبية أو التحويل البنكي الدولي"
                : lang === "fr"
                ? "Choisissez votre plan et effectuez votre paiement en toute sécurité via BaridiMob, CCP, Edahabia ou virement bancaire"
                : "Choose your plan and complete your payment securely via BaridiMob, CCP, Edahabia, or international bank transfer"}
            </p>
            <div className="flex items-center justify-center gap-4 mt-8 flex-wrap">
              {[
                { icon: Shield, label: lang === "ar" ? "مدفوعات آمنة" : "Secure Payments" },
                { icon: CheckCircle, label: lang === "ar" ? "تأكيد يدوي" : "Manual Verification" },
                { icon: Globe, label: lang === "ar" ? "محلي ودولي" : "Local & International" },
              ].map((b) => (
                <div key={b.label} className="flex items-center gap-1.5 text-white/80 text-xs font-semibold">
                  <b.icon className="w-4 h-4 text-green-400" />
                  {b.label}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* ── PLAN SELECTION ── */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h2 className="text-xl font-black text-gray-900 dark:text-white mb-5 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            {lang === "ar" ? "اختر خطة الاشتراك" : lang === "fr" ? "Choisissez votre plan" : "Select Your Plan"}
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {PLANS.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPlan(p.id)}
                className={`relative rounded-2xl p-5 border-2 text-start transition-all ${
                  selectedPlan === p.id
                    ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-amber-300"
                }`}
              >
                {selectedPlan === p.id && (
                  <div className="absolute top-3 end-3">
                    <Check className="w-5 h-5 text-amber-500" />
                  </div>
                )}
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${p.color} flex items-center justify-center mb-3`}>
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <p className="font-black text-gray-900 dark:text-white text-sm">{getPlanName(p)}</p>
                <p className="text-lg font-black text-amber-600 dark:text-amber-400 mt-1">
                  {p.price === 0 ? (lang === "ar" ? "مجاني" : lang === "fr" ? "Gratuit" : "Free") : `${p.price.toLocaleString()} DZD`}
                  {p.price > 0 && <span className="text-xs font-normal text-gray-400">/mo</span>}
                </p>
              </button>
            ))}
          </div>
        </motion.section>

        {/* ── METHOD TABS ── */}
        <div className="flex gap-3 mb-8">
          {[
            { id: "local" as const, label: lang === "ar" ? "دفع محلي 🇩🇿" : lang === "fr" ? "Paiement Local 🇩🇿" : "Local Payment 🇩🇿" },
            { id: "international" as const, label: lang === "ar" ? "تحويل دولي 🌍" : lang === "fr" ? "Virement International 🌍" : "International Transfer 🌍" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveMethod(m.id)}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                activeMethod === m.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200/50 dark:shadow-indigo-900/30"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-indigo-300"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">

          {/* ── LEFT: PAYMENT DETAILS ── */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {activeMethod === "local" ? (
                <motion.div key="local" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>

                  {/* Local Payment Methods */}
                  <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm mb-5">
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">📱</div>
                        <div>
                          <p className="text-xs font-bold text-yellow-100 uppercase tracking-wider">
                            {lang === "ar" ? "الدفع المحلي الجزائري" : lang === "fr" ? "Paiement Local Algérien" : "Algerian Local Payment"}
                          </p>
                          <h3 className="text-xl font-black text-white">BaridiMob / CCP / Edahabia</h3>
                        </div>
                      </div>
                    </div>

                    <div className="p-5">
                      {/* Method selector */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
                        {METHODS.filter(m => m.id !== "bank_transfer").map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setPaymentMethod(m.id)}
                            className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                              paymentMethod === m.id ? "border-amber-500 " + m.color : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
                            }`}
                          >
                            <div className="text-xl mb-1">{m.icon}</div>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300">{m.label}</p>
                          </button>
                        ))}
                      </div>

                      {/* CCP Account */}
                      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-4">
                        <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "رقم حساب CCP" : lang === "fr" ? "N° de Compte CCP" : "CCP Account Number"}
                        </p>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xl font-mono font-black text-gray-900 dark:text-white tracking-wider">{CCP_ACCOUNT}</p>
                          <CopyBtn value={CCP_ACCOUNT} />
                        </div>
                        <p className="text-xs text-amber-600 dark:text-amber-500 mt-2 font-medium">
                          {lang === "ar" ? "استخدم هذا الرقم للتحويل عبر بريدي موب أو في أي وكالة بريد" : lang === "fr" ? "Utilisez ce numéro pour BaridiMob ou en agence postale" : "Use this number for BaridiMob app or at any post office"}
                        </p>
                      </div>

                      {/* QR Placeholder */}
                      <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-4 mb-4">
                        <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center shrink-0">
                          <div className="grid grid-cols-3 gap-0.5">
                            {[...Array(9)].map((_, i) => (
                              <div key={i} className={`w-4 h-4 rounded-sm ${i % 3 === 0 || i === 4 ? "bg-gray-800 dark:bg-white" : "bg-gray-200 dark:bg-gray-600"}`} />
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 dark:text-white mb-0.5">
                            {lang === "ar" ? "رمز QR للدفع" : lang === "fr" ? "QR Code de Paiement" : "Payment QR Code"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {lang === "ar" ? "سيُتاح قريباً عبر تطبيق بريدي موب" : lang === "fr" ? "Bientôt disponible via BaridiMob" : "Coming soon via BaridiMob app"}
                          </p>
                        </div>
                      </div>

                      {/* Steps */}
                      <div className="space-y-2">
                        {(lang === "ar"
                          ? ["افتح تطبيق بريدي موب أو اذهب إلى أي وكالة بريد", `حوّل المبلغ إلى حساب CCP رقم: ${CCP_ACCOUNT}`, "احتفظ بصورة وصل التحويل", "أدخل رقم مرجع العملية في النموذج أدناه"]
                          : lang === "fr"
                          ? ["Ouvrez l'app BaridiMob ou visitez une agence postale", `Transférez le montant au compte CCP: ${CCP_ACCOUNT}`, "Conservez la capture d'écran du reçu", "Saisissez la référence de transaction ci-dessous"]
                          : [`Open BaridiMob app or visit any post office`, `Transfer to CCP account: ${CCP_ACCOUNT}`, "Save a screenshot of the payment receipt", "Enter your transaction reference below"]
                        ).map((step, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-gray-400">
                            <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">{i + 1}</span>
                            {step}
                          </div>
                        ))}
                      </div>

                      {/* WhatsApp Help */}
                      <a
                        href="https://wa.me/213557303447?text=Bonjour%20DzTour%2C%20j%27ai%20effectu%C3%A9%20un%20paiement%20et%20j%27ai%20besoin%20d%27aide."
                        target="_blank" rel="noreferrer"
                        className="mt-5 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm transition-all"
                      >
                        <MessageCircle className="w-4 h-4" />
                        {lang === "ar" ? "مساعدة عبر واتساب" : lang === "fr" ? "Aide via WhatsApp" : "WhatsApp Assistance"}
                      </a>
                    </div>
                  </div>

                  {/* Important notice */}
                  <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-2xl">
                    <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed font-medium">
                      {lang === "ar"
                        ? "بعد إتمام الدفع، قم بتحميل صورة وصل الدفع وأدخل رقم مرجع العملية في النموذج المجاور للتأكيد."
                        : lang === "fr"
                        ? "Après le paiement, téléchargez une capture d'écran du reçu et saisissez la référence de transaction dans le formulaire ci-contre."
                        : "After payment, upload the receipt screenshot and enter your transaction reference in the form for confirmation."}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="intl" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>

                  {/* International Bank Transfer */}
                  <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                            <Building2 className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-blue-200 uppercase tracking-wider">
                              {lang === "ar" ? "تحويل بنكي دولي" : lang === "fr" ? "Virement Bancaire International" : "International Bank Transfer"}
                            </p>
                            <h3 className="text-lg font-black text-white">{BANK.name}</h3>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-white/20 rounded-xl px-3 py-1.5">
                          <Shield className="w-4 h-4 text-green-300" />
                          <span className="text-xs font-bold text-white">Secure</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="mb-4">
                        <p className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                          {lang === "ar" ? "تفاصيل الحساب البنكي" : lang === "fr" ? "Coordonnées Bancaires" : "Bank Account Details"}
                        </p>
                        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl px-4 divide-y divide-gray-100 dark:divide-gray-700/50">
                          <BankRow label={lang === "ar" ? "المستفيد" : lang === "fr" ? "Bénéficiaire" : "Account Holder"} value={BANK.holder} />
                          <BankRow label={lang === "ar" ? "البنك" : lang === "fr" ? "Banque" : "Bank Name"} value={BANK.name} />
                          <BankRow label={lang === "ar" ? "رقم الحساب" : lang === "fr" ? "N° Compte" : "Account No."} value={BANK.account} />
                          <BankRow label="IBAN" value={BANK.iban} />
                          <BankRow label="SWIFT/BIC" value={BANK.swift} />
                          <BankRow label={lang === "ar" ? "رمز الفرز" : "Sort Code"} value={BANK.sort} />
                          <BankRow label={lang === "ar" ? "العملة" : lang === "fr" ? "Devise" : "Currency"} value={BANK.currency} />
                        </div>
                      </div>

                      {/* Bank Address */}
                      <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-900/50 dark:to-gray-900/50 rounded-2xl p-4 mb-4 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                          {lang === "ar" ? "عنوان البنك" : lang === "fr" ? "Adresse Bancaire" : "Bank Address"}
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed">{BANK.address}</p>
                      </div>

                      {/* Important notes */}
                      <div className="space-y-2.5">
                        {(lang === "ar"
                          ? ["تأكد من إدراج رقم مرجع العملية في تعليمات التحويل", "قد تستغرق التحويلات الدولية 2-5 أيام عمل", "العملة: يورو EUR — تحقق من رسوم صرف العملة", "احتفظ بإيصال التحويل وأدخل رقم المرجع أدناه"]
                          : lang === "fr"
                          ? ["Indiquez la référence de transaction dans les instructions", "Les virements internationaux prennent 2-5 jours ouvrés", "Devise : EUR — Vérifiez les frais de change", "Conservez le reçu et saisissez la référence ci-dessous"]
                          : ["Include transaction reference in payment instructions", "International transfers take 2-5 business days", "Currency: EUR — verify exchange rate fees", "Keep the transfer receipt and enter the reference below"]
                        ).map((note, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                            <ChevronRight className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5 rtl:rotate-180" />
                            {note}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── RIGHT: RECEIPT SUBMISSION FORM ── */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-8 text-center"
                >
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">
                    {lang === "ar" ? "تم استلام طلب الدفع!" : lang === "fr" ? "Demande reçue!" : "Payment Submitted!"}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm leading-relaxed">
                    {lang === "ar"
                      ? "شكراً لك! تم استلام تفاصيل دفعتك. سيتحقق فريقنا من الدفع خلال 24 ساعة ويؤكد اشتراكك."
                      : lang === "fr"
                      ? "Merci! Votre paiement a été reçu. Notre équipe vérifiera et confirmera votre abonnement dans les 24h."
                      : "Thank you! Your payment details have been received. Our team will verify and confirm your subscription within 24 hours."}
                  </p>
                  <a
                    href="https://wa.me/213557303447?text=Hello%20DzTour%2C%20I%20just%20submitted%20my%20payment."
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-sm transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {lang === "ar" ? "تابع عبر واتساب" : lang === "fr" ? "Suivre sur WhatsApp" : "Follow up on WhatsApp"}
                  </a>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 block w-full text-xs text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {lang === "ar" ? "إرسال دفعة أخرى" : lang === "fr" ? "Soumettre un autre paiement" : "Submit another payment"}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSubmit}
                  className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm"
                >
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <Send className="w-5 h-5 text-indigo-500" />
                      <h3 className="font-black text-gray-900 dark:text-white">
                        {lang === "ar" ? "تأكيد الدفع" : lang === "fr" ? "Confirmer le Paiement" : "Confirm Payment"}
                      </h3>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {lang === "ar" ? "أدخل تفاصيل دفعتك للمراجعة والتأكيد" : lang === "fr" ? "Saisissez les détails pour vérification" : "Enter your payment details for review and confirmation"}
                    </p>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* Selected Plan Summary */}
                    <div className={`flex items-center justify-between p-3 rounded-xl bg-gradient-to-r ${plan.color} text-white`}>
                      <div>
                        <p className="text-xs font-bold text-white/80">{lang === "ar" ? "الخطة المختارة" : lang === "fr" ? "Plan sélectionné" : "Selected Plan"}</p>
                        <p className="font-black">{getPlanName(plan)}</p>
                      </div>
                      <p className="font-black text-xl">
                        {plan.price === 0 ? (lang === "ar" ? "مجاني" : "Free") : `${plan.price.toLocaleString()} DZD`}
                      </p>
                    </div>

                    {/* Name */}
                    <div>
                      <label className="text-xs font-black text-gray-700 dark:text-gray-300 mb-1.5 block">
                        {lang === "ar" ? "الاسم الكامل *" : lang === "fr" ? "Nom Complet *" : "Full Name *"}
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder={lang === "ar" ? "اسمك الكامل" : lang === "fr" ? "Votre nom complet" : "Your full name"}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        required
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="text-xs font-black text-gray-700 dark:text-gray-300 mb-1.5 block">
                        {lang === "ar" ? "البريد الإلكتروني *" : lang === "fr" ? "Email *" : "Email Address *"}
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="your@email.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        required
                      />
                    </div>

                    {/* Transaction Reference */}
                    <div>
                      <label className="text-xs font-black text-gray-700 dark:text-gray-300 mb-1.5 block">
                        {lang === "ar" ? "رقم مرجع العملية *" : lang === "fr" ? "Référence de Transaction *" : "Transaction Reference *"}
                      </label>
                      <input
                        type="text"
                        value={form.transactionRef}
                        onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                        placeholder={lang === "ar" ? "رقم العملية من تطبيق بريدي موب أو البنك" : lang === "fr" ? "Numéro de transaction BaridiMob ou bancaire" : "Transaction ID from BaridiMob or bank"}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        required
                      />
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="text-xs font-black text-gray-700 dark:text-gray-300 mb-1.5 block">
                        {lang === "ar" ? "ملاحظات إضافية" : lang === "fr" ? "Notes Supplémentaires" : "Additional Notes"}
                      </label>
                      <textarea
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder={lang === "ar" ? "أي معلومات إضافية تساعدنا في تأكيد دفعتك..." : lang === "fr" ? "Informations supplémentaires..." : "Any additional info to help us verify your payment..."}
                        rows={3}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                      />
                    </div>

                    {/* Receipt note */}
                    <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl">
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700 dark:text-amber-300 font-medium leading-relaxed">
                        {lang === "ar"
                          ? "بعد إرسال النموذج، أرسل صورة وصل الدفع عبر واتساب على الرقم: 0557303447"
                          : lang === "fr"
                          ? "Après soumission, envoyez une capture du reçu via WhatsApp: 0557303447"
                          : "After submitting, send your receipt screenshot via WhatsApp: 0557303447"}
                      </p>
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl">
                        <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-black text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 shadow-lg shadow-indigo-200/40 dark:shadow-indigo-900/30"
                    >
                      {submitting ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {lang === "ar" ? "إرسال تأكيد الدفع" : lang === "fr" ? "Soumettre la Confirmation" : "Submit Payment Confirmation"}
                          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* My Payments */}
            {token && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                <button
                  onClick={() => { if (!showMyPayments) loadMyPayments(); else setShowMyPayments(false); }}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <span className="font-bold text-sm text-gray-900 dark:text-white">
                      {lang === "ar" ? "مدفوعاتي" : lang === "fr" ? "Mes Paiements" : "My Payments"}
                    </span>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${showMyPayments ? "rotate-90" : ""}`} />
                </button>

                <AnimatePresence>
                  {showMyPayments && (
                    <motion.div
                      initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                      className="overflow-hidden border-t border-gray-100 dark:border-gray-700"
                    >
                      {loadingPayments ? (
                        <div className="p-8 text-center"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
                      ) : myPayments.length === 0 ? (
                        <div className="p-6 text-center text-gray-400 text-sm">
                          {lang === "ar" ? "لا توجد مدفوعات بعد" : lang === "fr" ? "Aucun paiement encore" : "No payments yet"}
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                          {myPayments.map((p: any) => {
                            const sc = STATUS_CONFIG[p.status as keyof typeof STATUS_CONFIG];
                            const StatusIcon = sc.icon;
                            return (
                              <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="font-bold text-sm text-gray-900 dark:text-white">{p.planName}</p>
                                  <p className="text-xs text-gray-500">#{p.transactionRef}</p>
                                  <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="font-black text-sm text-indigo-600 dark:text-indigo-400">{p.amount.toLocaleString()} {p.currency}</p>
                                  <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold mt-1 ${sc.color}`}>
                                    <StatusIcon className="w-3 h-3" />
                                    {lang === "ar" ? sc.labelAr : lang === "fr" ? sc.labelFr : sc.label}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Security badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Lock, label: lang === "ar" ? "HTTPS آمن" : "HTTPS Secure", sub: lang === "ar" ? "تشفير كامل" : "Encrypted" },
                { icon: Shield, label: lang === "ar" ? "بيانات محمية" : "Data Protected", sub: lang === "ar" ? "لا مشاركة" : "No sharing" },
                { icon: CheckCircle, label: lang === "ar" ? "تحقق يدوي" : "Human Verified", sub: lang === "ar" ? "خلال 24 ساعة" : "Within 24h" },
              ].map((b) => (
                <div key={b.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-3 text-center">
                  <b.icon className="w-5 h-5 text-green-500 mx-auto mb-1.5" />
                  <p className="text-[10px] font-black text-gray-700 dark:text-gray-300 leading-tight">{b.label}</p>
                  <p className="text-[9px] text-gray-400">{b.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
