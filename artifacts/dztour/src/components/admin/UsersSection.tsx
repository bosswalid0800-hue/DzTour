import { useState, useEffect, useCallback } from "react";
import { adminRequest, StatusBadge, Spinner, EmptyState, SearchBar, Modal, Field, Select, ActionBtn, ROLE_COLORS } from "./shared";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  createdAt: string;
}

export default function UsersSection() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [editUser, setEditUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState("user");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<User[]>("/admin/users");
      setUsers(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openEdit = (u: User) => { setEditUser(u); setNewRole(u.role); };

  const saveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setSaving(true);
    try {
      const updated = await adminRequest<User>(`/admin/users/${editUser.id}/role`, {
        method: "PATCH", body: JSON.stringify({ role: newRole }),
      });
      setUsers(prev => prev.map(u => u.id === updated.id ? { ...u, role: updated.role } : u));
      setEditUser(null);
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const deleteUser = async (id: number) => {
    if (!confirm("Delete this user? This is permanent.")) return;
    setDeleting(id);
    try {
      await adminRequest(`/admin/users/${id}`, { method: "DELETE" });
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (e: any) { alert(e.message); }
    finally { setDeleting(null); }
  };

  const filtered = users.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = { all: users.length, admin: users.filter(u => u.role === "admin").length, partner: users.filter(u => u.role === "partner").length, user: users.filter(u => u.role === "user").length };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search by name or email…" /></div>
            <div className="flex gap-1.5 flex-wrap">
              {(["all", "admin", "partner", "user"] as const).map(r => (
                <button key={r} onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all capitalize ${roleFilter === r ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"}`}>
                  {r} <span className="opacity-60">({counts[r]})</span>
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
          <EmptyState icon="👥" title="No users found" />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(u => (
              <div key={u.id} className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {u.name[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}{u.phone ? ` · ${u.phone}` : ""}</p>
                  <p className="text-[11px] text-gray-300 dark:text-gray-600">{new Date(u.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${ROLE_COLORS[u.role] ?? ROLE_COLORS.user}`}>{u.role}</span>
                  <ActionBtn onClick={() => openEdit(u)} variant="default" size="xs">✏️ Role</ActionBtn>
                  <ActionBtn onClick={() => deleteUser(u.id)} disabled={deleting === u.id} variant="danger" size="xs">
                    {deleting === u.id ? <Spinner size={3} /> : "🗑️"}
                  </ActionBtn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!editUser} title={`Change Role — ${editUser?.name}`} onClose={() => setEditUser(null)}>
        <form onSubmit={saveRole} className="space-y-4">
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm text-gray-600 dark:text-gray-400">
            <p><strong>Email:</strong> {editUser?.email}</p>
            <p className="mt-0.5"><strong>Current role:</strong> <span className="capitalize">{editUser?.role}</span></p>
          </div>
          <Select
            label="New Role"
            name="role"
            value={newRole}
            onChange={setNewRole}
            options={[
              { value: "user", label: "User — Standard access" },
              { value: "partner", label: "Partner — Business account" },
              { value: "admin", label: "Admin — Full access" },
            ]}
          />
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-400">
            ⚠️ Role changes take effect immediately on next login.
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditUser(null)} className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <Spinner size={4} />} Save Role
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
