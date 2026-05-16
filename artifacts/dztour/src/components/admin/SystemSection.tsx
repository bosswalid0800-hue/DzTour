import { useState, useEffect, useCallback } from "react";
import { adminRequest, Spinner, ActionBtn } from "./shared";

interface SbStatus { tables: Record<string, boolean>; sql?: string; }
interface SbStats { totalPlaces: number; totalHotels: number; totalRestaurants: number; totalTaxis: number; totalReviews: number; }

export default function SystemSection() {
  const [sbStatus, setSbStatus] = useState<SbStatus | null>(null);
  const [sbStats, setSbStats] = useState<SbStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [migrating, setMigrating] = useState(false);
  const [migrateResult, setMigrateResult] = useState<any>(null);
  const [showSql, setShowSql] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [status, stats] = await Promise.all([
        adminRequest<SbStatus>("/sb/status"),
        adminRequest<SbStats>("/sb/admin/stats"),
      ]);
      setSbStatus(status);
      setSbStats(stats);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const runMigration = async () => {
    setMigrating(true);
    try {
      const result = await adminRequest<any>("/sb/migrate", { method: "POST" });
      setMigrateResult(result);
      await load();
    } catch (e: any) { setMigrateResult({ error: e.message }); }
    finally { setMigrating(false); }
  };

  const allTablesOk = sbStatus ? Object.values(sbStatus.tables).every(Boolean) : false;
  const missingTables = sbStatus ? Object.entries(sbStatus.tables).filter(([, ok]) => !ok).map(([t]) => t) : [];

  const sysInfo = [
    { label: "Platform", value: "DzTour Algeria" },
    { label: "Stack", value: "React + Express + PostgreSQL + Supabase" },
    { label: "Supabase Project", value: "njxzndnevdumnvwxjfcr.supabase.co" },
    { label: "Storage Bucket", value: "dztour-images" },
    { label: "Environment", value: import.meta.env.MODE ?? "development" },
  ];

  if (loading) return <div className="py-20 flex justify-center"><Spinner size={10} /></div>;

  return (
    <div className="space-y-6">
      {/* Supabase health */}
      <div className={`rounded-2xl p-5 ${allTablesOk
        ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
        : "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800"}`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">{allTablesOk ? "✅" : "⚠️"}</span>
              <p className="font-bold text-gray-900 dark:text-white">
                {allTablesOk ? "All Supabase tables ready" : `${missingTables.length} table(s) missing: ${missingTables.join(", ")}`}
              </p>
            </div>
            <p className="text-xs text-gray-500">Connected to: njxzndnevdumnvwxjfcr.supabase.co</p>
          </div>
          <div className="flex gap-2 shrink-0">
            {!allTablesOk && (
              <button onClick={runMigration} disabled={migrating}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-xl flex items-center gap-2 disabled:opacity-50">
                {migrating ? <Spinner size={4} /> : "⚡"} Create Tables
              </button>
            )}
            <ActionBtn onClick={load} variant="default">🔄 Refresh</ActionBtn>
          </div>
        </div>
      </div>

      {/* Table status grid */}
      {sbStatus && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Supabase Tables</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {Object.entries(sbStatus.tables).map(([name, ok]) => (
              <div key={name} className={`rounded-xl p-3 text-center text-xs font-semibold border ${ok
                ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                : "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"}`}>
                <div className="text-base mb-1">{ok ? "✅" : "❌"}</div>
                {name}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Migration result */}
      {migrateResult && (
        <div className={`rounded-xl p-4 text-sm border ${migrateResult.ok
          ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800 text-green-700"
          : "bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700 text-gray-700 dark:text-gray-300"}`}>
          {migrateResult.ok
            ? "✅ Tables created successfully!"
            : (
              <div>
                <p className="font-semibold mb-2">⚠️ {migrateResult.message || migrateResult.error}</p>
                {migrateResult.sql && (
                  <>
                    <button onClick={() => setShowSql(!showSql)} className="text-amber-600 font-semibold underline text-xs">
                      {showSql ? "Hide SQL" : "Show SQL to run manually"}
                    </button>
                    {showSql && (
                      <pre className="mt-3 bg-gray-900 text-green-400 rounded-xl p-4 text-xs overflow-auto max-h-64 whitespace-pre-wrap">{migrateResult.sql}</pre>
                    )}
                  </>
                )}
              </div>
            )}
        </div>
      )}

      {/* Supabase stats */}
      {sbStats && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Content Statistics</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: "Tourist Places", value: sbStats.totalPlaces, icon: "🏛️", color: "from-teal-400 to-emerald-500" },
              { label: "Hotels", value: sbStats.totalHotels, icon: "🏨", color: "from-blue-400 to-indigo-500" },
              { label: "Restaurants", value: sbStats.totalRestaurants, icon: "🍽️", color: "from-orange-400 to-amber-500" },
              { label: "Transport", value: sbStats.totalTaxis, icon: "🚕", color: "from-yellow-400 to-orange-500" },
              { label: "Reviews", value: sbStats.totalReviews, icon: "⭐", color: "from-purple-400 to-pink-500" },
            ].map(s => (
              <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-xl p-4 text-white`}>
                <div className="text-xl mb-1">{s.icon}</div>
                <div className="text-xl font-extrabold">{s.value}</div>
                <div className="text-white/70 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* System info */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">System Information</h3>
        <div className="space-y-2">
          {sysInfo.map(s => (
            <div key={s.label} className="flex items-center gap-3 py-2 border-b border-gray-50 dark:border-gray-700 last:border-0">
              <span className="text-xs font-semibold text-gray-500 w-32 shrink-0">{s.label}</span>
              <span className="text-sm text-gray-900 dark:text-white font-mono">{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
