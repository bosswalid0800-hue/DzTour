import { useState, useEffect, useCallback } from "react";
import { adminRequest, adminUpload, StatusBadge, Spinner, EmptyState, SearchBar, Modal, Field, TextArea, Select, ActionBtn } from "./shared";

type ContentType = "places" | "hotels" | "restaurants" | "taxis";

interface ContentItem {
  id: string;
  status: string;
  created_at: string;
  [key: string]: any;
}

const TYPE_CONFIG: Record<ContentType, {
  label: string; icon: string; plural: string;
  url: string;
  fields: Array<{ key: string; label: string; type?: string; required?: boolean; placeholder?: string; span?: 1 | 2; textarea?: boolean; select?: string[] }>;
  titleKey: string; subtitleKeys: string[];
}> = {
  places: {
    label: "Tourist Place", icon: "🏛️", plural: "Tourist Places", url: "/sb/places", titleKey: "name",
    subtitleKeys: ["city", "category"],
    fields: [
      { key: "name", label: "Name", required: true, span: 2 },
      { key: "city", label: "City", required: true },
      { key: "category", label: "Category", select: ["Monuments", "Nature", "Beach", "Desert", "Museum", "Religious Site", "Historical Site", "Park", "Other"] },
      { key: "description", label: "Description", textarea: true, span: 2 },
      { key: "image_url", label: "Image URL", span: 2 },
      { key: "latitude", label: "Latitude", type: "number" },
      { key: "longitude", label: "Longitude", type: "number" },
      { key: "status", label: "Status", select: ["active", "pending", "inactive"] },
    ],
  },
  hotels: {
    label: "Hotel", icon: "🏨", plural: "Hotels", url: "/sb/hotels", titleKey: "hotel_name",
    subtitleKeys: ["city", "stars"],
    fields: [
      { key: "hotel_name", label: "Hotel Name", required: true, span: 2 },
      { key: "city", label: "City", required: true },
      { key: "stars", label: "Stars (1–5)", type: "number" },
      { key: "price", label: "Price/Night (DZD)", type: "number" },
      { key: "phone", label: "Phone" },
      { key: "address", label: "Address" },
      { key: "image_url", label: "Image URL", span: 2 },
      { key: "description", label: "Description", textarea: true, span: 2 },
      { key: "status", label: "Status", select: ["active", "pending", "inactive"] },
    ],
  },
  restaurants: {
    label: "Restaurant", icon: "🍽️", plural: "Restaurants", url: "/sb/restaurants", titleKey: "name",
    subtitleKeys: ["city", "type"],
    fields: [
      { key: "name", label: "Name", required: true, span: 2 },
      { key: "city", label: "City", required: true },
      { key: "type", label: "Cuisine Type", placeholder: "e.g. Algerian, Italian…" },
      { key: "rating", label: "Rating (0–5)", type: "number" },
      { key: "price_range", label: "Price Range", placeholder: "$, $$, $$$" },
      { key: "phone", label: "Phone" },
      { key: "image_url", label: "Image URL", span: 2 },
      { key: "description", label: "Description", textarea: true, span: 2 },
      { key: "status", label: "Status", select: ["active", "pending", "inactive"] },
    ],
  },
  taxis: {
    label: "Transport", icon: "🚕", plural: "Transport", url: "/sb/taxis", titleKey: "driver_name",
    subtitleKeys: ["city", "phone"],
    fields: [
      { key: "driver_name", label: "Driver Name", required: true, span: 2 },
      { key: "phone", label: "Phone", required: true },
      { key: "city", label: "City", required: true },
      { key: "car_type", label: "Vehicle Type", placeholder: "e.g. Sedan, SUV, Van…" },
      { key: "license_plate", label: "License Plate" },
      { key: "available", label: "Available?", select: ["true", "false"] },
    ],
  },
};

export default function ContentSection() {
  const [activeType, setActiveType] = useState<ContentType>("places");
  const [items, setItems] = useState<Record<ContentType, ContentItem[]>>({ places: [], hotels: [], restaurants: [], taxis: [] });
  const [loading, setLoading] = useState<Record<ContentType, boolean>>({ places: true, hotels: true, restaurants: true, taxis: true });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modal, setModal] = useState<{ open: boolean; mode: "add" | "edit"; item?: ContentItem }>({ open: false, mode: "add" });
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const cfg = TYPE_CONFIG[activeType];

  const loadType = useCallback(async (type: ContentType) => {
    setLoading(p => ({ ...p, [type]: true }));
    try {
      const data = await adminRequest<ContentItem[]>(TYPE_CONFIG[type].url);
      setItems(p => ({ ...p, [type]: data }));
    } catch {}
    finally { setLoading(p => ({ ...p, [type]: false })); }
  }, []);

  useEffect(() => {
    (["places", "hotels", "restaurants", "taxis"] as ContentType[]).forEach(t => loadType(t));
  }, [loadType]);

  const openAdd = () => { setForm({}); setImageFile(null); setModal({ open: true, mode: "add" }); };
  const openEdit = (item: ContentItem) => {
    const f: Record<string, string> = {};
    Object.entries(item).forEach(([k, v]) => { f[k] = v == null ? "" : String(v); });
    setForm(f); setImageFile(null); setModal({ open: true, mode: "edit", item });
  };
  const closeModal = () => { setModal({ open: false, mode: "add" }); setForm({}); setImageFile(null); };

  const handleImageUpload = async (): Promise<string | undefined> => {
    if (!imageFile) return undefined;
    setUploading(true);
    try {
      const { url } = await adminUpload("/sb/upload", imageFile, { folder: activeType });
      return url;
    } catch (e: any) { alert("Image upload failed: " + e.message); return undefined; }
    finally { setUploading(false); }
  };

  const saveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const imageUrl = await handleImageUpload();
      const body: Record<string, any> = {};
      Object.entries(form).forEach(([k, v]) => { if (v !== "" && k !== "id" && k !== "created_at" && k !== "updated_at") body[k] = v; });
      if (imageUrl) body.image_url = imageUrl;

      if (modal.mode === "add") {
        await adminRequest(cfg.url, { method: "POST", body: JSON.stringify(body) });
      } else {
        await adminRequest(`${cfg.url}/${modal.item!.id}`, { method: "PUT", body: JSON.stringify(body) });
      }
      closeModal();
      loadType(activeType);
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const deleteItem = async (id: string) => {
    if (!confirm(`Delete this ${cfg.label}? This is permanent.`)) return;
    setDeleting(id);
    try {
      await adminRequest(`${cfg.url}/${id}`, { method: "DELETE" });
      setItems(p => ({ ...p, [activeType]: p[activeType].filter(i => i.id !== id) }));
    } catch (e: any) { alert(e.message); }
    finally { setDeleting(null); }
  };

  const currentItems = items[activeType];
  const filtered = currentItems.filter(item => {
    const title = String(item[cfg.titleKey] ?? "");
    const city = String(item.city ?? "");
    const matchSearch = !search || title.toLowerCase().includes(search.toLowerCase()) || city.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-4">
      {/* Type tabs */}
      <div className="flex gap-1.5 flex-wrap bg-white dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 w-fit">
        {(Object.entries(TYPE_CONFIG) as [ContentType, typeof TYPE_CONFIG.places][]).map(([type, c]) => (
          <button key={type} onClick={() => { setActiveType(type); setSearch(""); setStatusFilter("all"); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeType === type ? "bg-amber-500 text-white shadow-md" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"}`}>
            <span>{c.icon}</span>{c.plural}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeType === type ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-500"}`}>
              {items[type].length}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder={`Search ${cfg.plural.toLowerCase()}…`} /></div>
            <div className="flex gap-2">
              <div className="flex gap-1.5">
                {["all", "active", "pending", "inactive"].map(s => (
                  <button key={s} onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all capitalize ${statusFilter === s ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"}`}>
                    {s}
                  </button>
                ))}
              </div>
              <button onClick={openAdd} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl flex items-center gap-1 whitespace-nowrap">
                + Add {cfg.label}
              </button>
            </div>
          </div>
        </div>

        {loading[activeType] ? (
          <div className="py-16 flex justify-center"><Spinner size={8} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={cfg.icon} title={`No ${cfg.plural.toLowerCase()} found`} sub="Add one using the button above." />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(item => (
              <div key={item.id} className="p-4 flex items-center gap-3">
                {item.image_url ? (
                  <img src={item.image_url} alt="" className="w-12 h-10 rounded-xl object-cover shrink-0 border border-gray-100 dark:border-gray-700" />
                ) : (
                  <div className="w-12 h-10 rounded-xl bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-lg shrink-0">{cfg.icon}</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{item[cfg.titleKey]}</p>
                  <p className="text-xs text-gray-400 truncate">
                    {cfg.subtitleKeys.map(k => {
                      const v = item[k];
                      if (!v) return null;
                      if (k === "stars") return "⭐".repeat(Number(v));
                      return String(v);
                    }).filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={item.status ?? "active"} />
                  <ActionBtn onClick={() => openEdit(item)} variant="default" size="xs">✏️ Edit</ActionBtn>
                  <ActionBtn onClick={() => deleteItem(item.id)} disabled={deleting === item.id} variant="danger" size="xs">
                    {deleting === item.id ? <Spinner size={3} /> : "🗑️"}
                  </ActionBtn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal.open} title={`${modal.mode === "add" ? "Add" : "Edit"} ${cfg.label}`} size="lg" onClose={closeModal}>
        <form onSubmit={saveItem} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {cfg.fields.map(f => {
              const val = form[f.key] ?? "";
              const onChange = (v: string) => setForm(p => ({ ...p, [f.key]: v }));
              const colSpan = f.span === 2 ? "col-span-2" : "";
              if (f.textarea) return (
                <div key={f.key} className={colSpan}>
                  <TextArea label={f.label} name={f.key} value={val} onChange={onChange} />
                </div>
              );
              if (f.select) return (
                <div key={f.key} className={colSpan}>
                  <Select label={f.label} name={f.key} value={val} onChange={onChange}
                    options={f.select.map(s => ({ value: s, label: s }))} />
                </div>
              );
              return (
                <div key={f.key} className={colSpan}>
                  <Field label={f.label} name={f.key} value={val} onChange={onChange}
                    type={f.type ?? "text"} required={f.required} placeholder={f.placeholder} />
                </div>
              );
            })}
          </div>

          {/* Image upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Upload Image (replaces Image URL)</label>
            <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-gray-700 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 file:font-semibold hover:file:bg-amber-100 cursor-pointer" />
            {form.image_url && !imageFile && (
              <img src={form.image_url} alt="" className="mt-2 h-20 w-full object-cover rounded-xl" />
            )}
          </div>

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={closeModal} className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">Cancel</button>
            <button type="submit" disabled={saving || uploading}
              className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {(saving || uploading) && <Spinner size={4} />}
              {uploading ? "Uploading…" : modal.mode === "add" ? `Add ${cfg.label}` : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
