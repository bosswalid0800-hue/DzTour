import { useEffect, useRef } from "react";

const API = "/api";

export function getToken(): string | null {
  return localStorage.getItem("dztour_token");
}

export async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (!res.ok) {
    const e = await res.json().catch(() => ({ error: "Error" }));
    throw new Error(e.error ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export async function adminUpload(path: string, file: File, extra: Record<string, string> = {}): Promise<{ url: string; path: string }> {
  const token = getToken();
  const form = new FormData();
  form.append("file", file);
  Object.entries(extra).forEach(([k, v]) => form.append(k, v));
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!res.ok) { const e = await res.json().catch(() => ({ error: "Upload failed" })); throw new Error(e.error ?? "Upload failed"); }
  return res.json();
}

/* ── Status colours ─────────────────────────────── */
export const STATUS_COLORS: Record<string, string> = {
  active:    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  pending:   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  inactive:  "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
  rejected:  "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  suspended: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  confirmed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
};

export const ROLE_COLORS: Record<string, string> = {
  admin:   "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  partner: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  user:    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

/* ── Shared UI atoms ────────────────────────────── */
export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_COLORS[status] ?? STATUS_COLORS.inactive}`}>
      {status}
    </span>
  );
}

export function Spinner({ size = 5 }: { size?: number }) {
  return <span className={`inline-block w-${size} h-${size} border-2 border-current border-t-transparent rounded-full animate-spin`} />;
}

export function EmptyState({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  return (
    <div className="py-16 text-center">
      <div className="text-5xl mb-3">{icon}</div>
      <p className="font-semibold text-gray-600 dark:text-gray-400">{title}</p>
      {sub && <p className="text-sm text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export function SectionHeader({
  title, count, action,
}: { title: string; count?: number; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
      <h3 className="font-bold text-gray-900 dark:text-white">
        {title}
        {count != null && <span className="ml-2 text-xs font-normal text-gray-400">({count})</span>}
      </h3>
      {action}
    </div>
  );
}

export function Modal({
  open, title, size = "md", onClose, children,
}: {
  open: boolean;
  title: string;
  size?: "sm" | "md" | "lg" | "xl";
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const MAX: Record<string, string> = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/60 backdrop-blur-sm overflow-y-auto" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full ${MAX[size]} mb-8`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-bold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-all text-xl leading-none">×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label, name, value, onChange, type = "text", required, placeholder, hint,
}: {
  label: string; name: string; value: string; onChange: (v: string) => void;
  type?: string; required?: boolean; placeholder?: string; hint?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
      />
      {hint && <p className="text-[11px] text-gray-400 mt-0.5">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label, name, value, onChange, rows = 3, placeholder,
}: {
  label: string; name: string; value: string; onChange: (v: string) => void;
  rows?: number; placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">{label}</label>
      <textarea
        name={name}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all resize-none"
      />
    </div>
  );
}

export function Select({
  label, name, value, onChange, options,
}: {
  label: string; name: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">{label}</label>
      <select
        name={name}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function SaveBtn({ saving, label = "Save Changes" }: { saving: boolean; label?: string }) {
  return (
    <button type="submit" disabled={saving}
      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
      {saving && <Spinner size={4} />}
      {label}
    </button>
  );
}

export function SearchBar({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
      />
    </div>
  );
}

export function ActionBtn({
  onClick, disabled, variant = "default", size = "sm", children,
}: {
  onClick: () => void; disabled?: boolean; variant?: "default" | "danger" | "success" | "primary";
  size?: "xs" | "sm"; children: React.ReactNode;
}) {
  const base = "font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center gap-1";
  const sizes = { xs: "text-[11px] px-2.5 py-1", sm: "text-xs px-3 py-1.5" };
  const variants = {
    default:  "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600",
    danger:   "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30",
    success:  "bg-green-500 hover:bg-green-600 text-white",
    primary:  "bg-amber-500 hover:bg-amber-600 text-white",
  };
  return <button onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]} ${variants[variant]}`}>{children}</button>;
}
