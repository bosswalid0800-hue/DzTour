import { useState, useEffect } from "react";
import { api, type ApiPayment } from "@/lib/api";
import { adminRequest, StatusBadge, Spinner, EmptyState, SearchBar, ActionBtn } from "./shared";

const METHOD_LABELS: Record<string, string> = {
  baridimob: "BaridiMob", ccp: "CCP", edahabia: "Edahabia", bank_transfer: "Bank Transfer",
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  pending:   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  confirmed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected:  "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
};

export default function PaymentsSection() {
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    api.admin.payments().then(setPayments).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try {
      const updated = await api.admin.updatePayment(id, status);
      setPayments(prev => prev.map(p => p.id === id ? updated : p));
    } catch (e: any) { alert(e.message); }
    finally { setUpdating(null); }
  };

  const filtered = payments.filter(p => {
    const matchSearch = !search
      || (p.name ?? "").toLowerCase().includes(search.toLowerCase())
      || (p.email ?? "").toLowerCase().includes(search.toLowerCase())
      || (p.transactionRef ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pending = payments.filter(p => p.status === "pending");
  const confirmed = payments.filter(p => p.status === "confirmed");
  const totalRevenue = confirmed.reduce((s, p) => s + (p.amount ?? 0), 0);

  if (loading) return <div className="py-20 flex justify-center"><Spinner size={10} /></div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-4 text-white">
          <div className="text-2xl font-extrabold">{pending.length}</div>
          <div className="text-white/80 text-sm">Pending</div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-extrabold">{confirmed.length}</div>
          <div className="text-white/80 text-sm">Confirmed</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-extrabold">{totalRevenue.toLocaleString()}</div>
          <div className="text-white/80 text-sm">Revenue (DZD)</div>
        </div>
      </div>

      {pending.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
          <p className="text-sm font-bold text-amber-800 dark:text-amber-400">⚠️ {pending.length} payment{pending.length !== 1 ? "s" : ""} awaiting review</p>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search by name, email, or ref…" /></div>
            <div className="flex gap-1.5">
              {["all", "pending", "confirmed", "rejected"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all capitalize ${statusFilter === s ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="💳" title="No payments found" />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(p => (
              <div key={p.id} className="p-4 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{p.name}</p>
                    <span className="text-xs text-gray-400">{p.email}</span>
                  </div>
                  <p className="text-xs text-gray-500">{p.planName} · {METHOD_LABELS[p.method] ?? p.method}</p>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">Ref: {p.transactionRef}</p>
                  {p.notes && <p className="text-xs text-gray-400 italic mt-0.5 truncate">{p.notes}</p>}
                  <p className="text-[11px] text-gray-300 dark:text-gray-600 mt-0.5">{new Date(p.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-2">
                  <p className="font-black text-gray-900 dark:text-white">{p.amount.toLocaleString()} {p.currency}</p>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${PAYMENT_STATUS_COLORS[p.status] ?? ""}`}>{p.status}</span>
                  {p.status === "pending" && (
                    <div className="flex gap-1.5">
                      <ActionBtn onClick={() => updateStatus(p.id, "confirmed")} disabled={updating === p.id} variant="success" size="xs">
                        {updating === p.id ? <Spinner size={3} /> : "✓ Confirm"}
                      </ActionBtn>
                      <ActionBtn onClick={() => updateStatus(p.id, "rejected")} disabled={updating === p.id} variant="danger" size="xs">✗ Reject</ActionBtn>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
