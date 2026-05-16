import { useState, useEffect, useCallback } from "react";
import { adminRequest, StatusBadge, Spinner, EmptyState, SearchBar, Modal, Field, TextArea, Select, ActionBtn } from "./shared";

interface Partner {
  id: string;
  user_id: number;
  business_name: string;
  category?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  city?: string;
  address?: string;
  description?: string;
  logo?: string;
  website?: string;
  social_media?: string;
  working_hours?: string;
  price_range?: string;
  maps_url?: string;
  status: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
}

const CATEGORIES = ["Hotel", "Restaurant", "Tourist Place", "Transport", "Guide", "Activity", "Shop", "Other"];

export default function PartnersSection() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Partner | null>(null);
  const [editData, setEditData] = useState<Partial<Partner>>({});
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<Partner[]>("/admin/partners");
      setPartners(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openEdit = (p: Partner) => {
    setSelected(p);
    setEditData({ ...p });
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      const updated = await adminRequest<Partner>(`/admin/partners/${id}/status`, {
        method: "PATCH", body: JSON.stringify({ status }),
      });
      setPartners(prev => prev.map(p => p.id === id ? updated : p));
    } catch (e: any) { alert(e.message); }
    finally { setUpdating(null); }
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await adminRequest<Partner>(`/admin/partners/${selected.id}`, {
        method: "PUT", body: JSON.stringify(editData),
      });
      setPartners(prev => prev.map(p => p.id === selected.id ? updated : p));
      setSelected(null);
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const set = (key: keyof Partner) => (v: string) => setEditData(d => ({ ...d, [key]: v }));

  const filtered = partners.filter(p => {
    const matchSearch = !search || p.business_name.toLowerCase().includes(search.toLowerCase()) || (p.city ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    all: partners.length,
    pending: partners.filter(p => p.status === "pending").length,
    active: partners.filter(p => p.status === "active").length,
    suspended: partners.filter(p => p.status === "suspended").length,
    rejected: partners.filter(p => p.status === "rejected").length,
  };

  return (
    <div className="space-y-4">
      {/* Pending banner */}
      {counts.pending > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-xl">⏳</span>
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">{counts.pending} partner{counts.pending !== 1 ? "s" : ""} waiting for approval</p>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search partners…" /></div>
            <div className="flex gap-1.5 flex-wrap">
              {(["all", "pending", "active", "suspended", "rejected"] as const).map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all capitalize ${statusFilter === s ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"}`}>
                  {s} <span className="opacity-60">({counts[s]})</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Spinner size={8} /></div>
        ) : error ? (
          <div className="py-12 text-center text-red-500">{error}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="🤝" title="No partners found" />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(p => (
              <div key={p.id} className="p-4 flex items-start gap-3">
                {p.logo ? (
                  <img src={p.logo} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0 border border-gray-100 dark:border-gray-700" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shrink-0">
                    {p.business_name[0]?.toUpperCase() ?? "?"}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 dark:text-white">{p.business_name}</p>
                    <StatusBadge status={p.status} />
                    {p.category && <span className="text-[11px] text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">{p.category}</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{[p.city, p.phone, p.email].filter(Boolean).join(" · ")}</p>
                  {p.description && <p className="text-xs text-gray-500 mt-1 line-clamp-1">{p.description}</p>}
                  <p className="text-[11px] text-gray-300 dark:text-gray-600 mt-0.5">
                    Joined {new Date(p.created_at).toLocaleDateString()}
                    {p.website && <> · <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Website</a></>}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <ActionBtn onClick={() => openEdit(p)} variant="default" size="xs">✏️ Edit</ActionBtn>
                  {p.status === "pending" && (
                    <>
                      <ActionBtn onClick={() => updateStatus(p.id, "active")} disabled={updating === p.id} variant="success" size="xs">
                        {updating === p.id ? <Spinner size={3} /> : "✓ Approve"}
                      </ActionBtn>
                      <ActionBtn onClick={() => updateStatus(p.id, "rejected")} disabled={updating === p.id} variant="danger" size="xs">✗ Reject</ActionBtn>
                    </>
                  )}
                  {p.status === "active" && (
                    <ActionBtn onClick={() => updateStatus(p.id, "suspended")} disabled={updating === p.id} variant="danger" size="xs">⏸ Suspend</ActionBtn>
                  )}
                  {(p.status === "suspended" || p.status === "rejected") && (
                    <ActionBtn onClick={() => updateStatus(p.id, "active")} disabled={updating === p.id} variant="success" size="xs">↩ Restore</ActionBtn>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal open={!!selected} title={`Edit Partner — ${selected?.business_name}`} size="lg" onClose={() => setSelected(null)}>
        <form onSubmit={saveEdit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Business Name" name="business_name" value={editData.business_name ?? ""} onChange={set("business_name")} required />
            <Select label="Category" name="category" value={editData.category ?? "Other"}
              onChange={set("category")}
              options={CATEGORIES.map(c => ({ value: c, label: c }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" name="phone" value={editData.phone ?? ""} onChange={set("phone")} />
            <Field label="WhatsApp" name="whatsapp" value={editData.whatsapp ?? ""} onChange={set("whatsapp")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="City" name="city" value={editData.city ?? ""} onChange={set("city")} />
            <Field label="Email" name="email" value={editData.email ?? ""} onChange={set("email")} type="email" />
          </div>
          <Field label="Address" name="address" value={editData.address ?? ""} onChange={set("address")} />
          <Field label="Website" name="website" value={editData.website ?? ""} onChange={set("website")} placeholder="https://…" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Working Hours" name="working_hours" value={editData.working_hours ?? ""} onChange={set("working_hours")} placeholder="e.g. 9am–6pm" />
            <Field label="Price Range" name="price_range" value={editData.price_range ?? ""} onChange={set("price_range")} placeholder="e.g. $$" />
          </div>
          <TextArea label="Description" name="description" value={editData.description ?? ""} onChange={set("description")} />
          <Select label="Status" name="status" value={editData.status ?? "pending"}
            onChange={set("status")}
            options={[
              { value: "pending", label: "⏳ Pending" },
              { value: "active", label: "✅ Active" },
              { value: "suspended", label: "⏸ Suspended" },
              { value: "rejected", label: "✗ Rejected" },
            ]} />
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={() => setSelected(null)} className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <Spinner size={4} />} Save Partner
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
