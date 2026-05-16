import { useState, useEffect } from "react";
import { api, type ApiBooking } from "@/lib/api";
import { adminRequest, StatusBadge, Spinner, EmptyState, SearchBar, ActionBtn } from "./shared";

export default function BookingsSection() {
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [sbBookings, setSbBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [source, setSource] = useState<"pg" | "sb">("pg");
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      api.admin.bookings(),
      adminRequest<any[]>("/sb/bookings").catch(() => []),
    ]).then(([pg, sb]) => {
      setBookings(pg);
      setSbBookings(sb);
    }).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try {
      const updated = await adminRequest<ApiBooking>(`/bookings/${id}/status`, {
        method: "PATCH", body: JSON.stringify({ status }),
      });
      setBookings(prev => prev.map(b => b.id === id ? updated : b));
    } catch (e: any) { alert(e.message); }
    finally { setUpdating(null); }
  };

  const pgFiltered = bookings.filter(b => {
    const matchSearch = !search || (b.listingName ?? "").toLowerCase().includes(search.toLowerCase()) || (b.listingCity ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const sbFiltered = sbBookings.filter(b => {
    const matchSearch = !search || (b.place_name ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const currentList = source === "pg" ? pgFiltered : sbFiltered;

  const counts = {
    pg: { all: bookings.length, pending: bookings.filter(b => b.status === "pending").length, confirmed: bookings.filter(b => b.status === "confirmed").length },
    sb: { all: sbBookings.length },
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size={10} /></div>;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Bookings", value: bookings.length + sbBookings.length, color: "from-blue-500 to-indigo-600" },
          { label: "Pending (PG)", value: counts.pg.pending, color: "from-amber-500 to-orange-500" },
          { label: "Confirmed (PG)", value: counts.pg.confirmed, color: "from-emerald-500 to-teal-600" },
        ].map(c => (
          <div key={c.label} className={`bg-gradient-to-br ${c.color} rounded-2xl p-4 text-white`}>
            <div className="text-2xl font-extrabold">{c.value}</div>
            <div className="text-white/80 text-sm">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700 space-y-3">
          <div className="flex gap-2">
            {(["pg", "sb"] as const).map(s => (
              <button key={s} onClick={() => setSource(s)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${source === s ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200"}`}>
                {s === "pg" ? `📋 PostgreSQL (${counts.pg.all})` : `🗄️ Supabase (${counts.sb.all})`}
              </button>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search bookings…" /></div>
            <div className="flex gap-1.5 flex-wrap">
              {["all", "pending", "confirmed", "cancelled"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all capitalize ${statusFilter === s ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {currentList.length === 0 ? (
          <EmptyState icon="📋" title="No bookings found" />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {source === "pg" ? pgFiltered.map(b => (
              <div key={b.id} className="p-4 flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900 dark:text-white">{b.listingName}</p>
                  <p className="text-xs text-gray-400">{b.listingCity} · {b.listingType}</p>
                  {b.checkIn && <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(b.checkIn).toLocaleDateString()} → {b.checkOut ? new Date(b.checkOut).toLocaleDateString() : "?"}
                  </p>}
                  <p className="text-[11px] text-gray-300 dark:text-gray-600 mt-0.5">ID #{b.id}</p>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-2">
                  <p className="font-bold text-amber-600 dark:text-amber-400 text-sm">
                    {b.totalPrice ? `${b.totalPrice.toLocaleString()} DZD` : "—"}
                  </p>
                  <StatusBadge status={b.status} />
                  {b.status === "pending" && (
                    <div className="flex gap-1.5">
                      <ActionBtn onClick={() => updateStatus(b.id, "confirmed")} disabled={updating === b.id} variant="success" size="xs">
                        {updating === b.id ? <Spinner size={3} /> : "✓ Confirm"}
                      </ActionBtn>
                      <ActionBtn onClick={() => updateStatus(b.id, "cancelled")} disabled={updating === b.id} variant="danger" size="xs">✗ Cancel</ActionBtn>
                    </div>
                  )}
                </div>
              </div>
            )) : sbFiltered.map((b: any) => (
              <div key={b.id} className="p-4 flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900 dark:text-white">{b.place_name}</p>
                  <p className="text-xs text-gray-400">{b.place_type} · {b.guests ?? 1} guest(s)</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-amber-600 dark:text-amber-400 text-sm">
                    {b.total_price ? `${Number(b.total_price).toLocaleString()} DZD` : "—"}
                  </p>
                  <StatusBadge status={b.status ?? "pending"} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
