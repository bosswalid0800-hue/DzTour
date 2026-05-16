import { useState, useEffect, useCallback, useRef } from "react";
import { adminRequest, adminUpload, Spinner, EmptyState, ActionBtn } from "./shared";

interface MediaFile {
  name: string;
  path: string;
  size: number;
  contentType: string;
  createdAt: string;
  url: string;
  isFolder: boolean;
}

function formatBytes(b: number) {
  if (b === 0) return "0 B";
  const k = 1024, sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(b) / Math.log(k));
  return `${(b / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export default function MediaSection() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [folders, setFolders] = useState<string[]>([""]);
  const [currentFolder, setCurrentFolder] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState<MediaFile | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    try {
      const [filesData, foldersData] = await Promise.all([
        adminRequest<MediaFile[]>(`/admin/media?folder=${encodeURIComponent(currentFolder)}`),
        adminRequest<string[]>("/admin/media/folders"),
      ]);
      setFiles(filesData);
      setFolders(foldersData);
      setSelected(new Set());
    } catch {} finally { setLoading(false); }
  }, [currentFolder]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    if (!fileList.length) return;
    setUploading(true);
    try {
      await Promise.all(fileList.map(f => adminUpload("/sb/upload", f, { folder: currentFolder || "general" })));
      await loadFiles();
    } catch (e: any) { alert("Upload failed: " + e.message); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ""; }
  };

  const deleteSelected = async () => {
    if (!selected.size) return;
    if (!confirm(`Delete ${selected.size} file(s)? This is permanent.`)) return;
    setDeleting(true);
    try {
      await adminRequest("/admin/media", { method: "DELETE", body: JSON.stringify({ paths: Array.from(selected) }) });
      await loadFiles();
    } catch (e: any) { alert(e.message); }
    finally { setDeleting(false); }
  };

  const toggleSelect = (path: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path); else next.add(path);
      return next;
    });
  };

  const selectAll = () => {
    if (selected.size === files.length) setSelected(new Set());
    else setSelected(new Set(files.map(f => f.path)));
  };

  const filtered = files.filter(f => !search || f.name.toLowerCase().includes(search.toLowerCase()));
  const totalSize = files.reduce((s, f) => s + f.size, 0);

  const isImage = (f: MediaFile) => f.contentType.startsWith("image/");

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Folder selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-gray-500">📁</span>
            <select value={currentFolder} onChange={e => setCurrentFolder(e.target.value)}
              className="text-sm px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400">
              {folders.map(f => <option key={f} value={f}>{f || "(root)"}</option>)}
            </select>
          </div>

          {/* Search */}
          <div className="flex-1 min-w-[160px]">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter files…"
              className="w-full px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>

          {/* View toggle */}
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
            {(["grid", "list"] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${view === v ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm" : "text-gray-500"}`}>
                {v === "grid" ? "⊞" : "☰"}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-2 ml-auto">
            {selected.size > 0 && (
              <ActionBtn onClick={deleteSelected} disabled={deleting} variant="danger">
                {deleting ? <Spinner size={3} /> : `🗑️ Delete (${selected.size})`}
              </ActionBtn>
            )}
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-xl flex items-center gap-2 disabled:opacity-50">
              {uploading ? <Spinner size={4} /> : "⬆️"} Upload
            </button>
            <input ref={fileInputRef} type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleUpload} />
          </div>
        </div>

        {/* Stats bar */}
        <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
          <span>{files.length} file{files.length !== 1 ? "s" : ""}</span>
          <span>{formatBytes(totalSize)} total</span>
          {selected.size > 0 && <span className="text-amber-600 font-semibold">{selected.size} selected</span>}
          <button onClick={selectAll} className="text-amber-600 hover:underline ml-auto">
            {selected.size === files.length && files.length > 0 ? "Deselect all" : "Select all"}
          </button>
          <button onClick={loadFiles} className="text-gray-400 hover:text-gray-600">🔄 Refresh</button>
        </div>
      </div>

      {/* File grid/list */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center"><Spinner size={8} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="🖼️" title="No files found" sub="Upload files using the button above." />
        ) : view === "grid" ? (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filtered.map(f => (
              <div key={f.path} onClick={() => toggleSelect(f.path)}
                className={`relative group rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${selected.has(f.path) ? "border-amber-500 ring-2 ring-amber-400/50" : "border-transparent hover:border-gray-200 dark:hover:border-gray-600"}`}>
                {selected.has(f.path) && (
                  <div className="absolute top-1.5 left-1.5 z-10 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">✓</div>
                )}
                {isImage(f) ? (
                  <img src={f.url} alt={f.name} className="w-full aspect-square object-cover" loading="lazy" />
                ) : (
                  <div className="w-full aspect-square bg-gray-100 dark:bg-gray-700 flex flex-col items-center justify-center text-gray-400">
                    <span className="text-3xl">📄</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-[10px] truncate font-medium">{f.name}</p>
                  <p className="text-white/60 text-[9px]">{formatBytes(f.size)}</p>
                </div>
                <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <button onClick={e => { e.stopPropagation(); setPreview(f); }}
                    className="w-6 h-6 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-gray-700 text-[11px]">👁️</button>
                  <a href={f.url} download target="_blank" rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="w-6 h-6 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-gray-700 text-[11px]">⬇️</a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(f => (
              <div key={f.path} onClick={() => toggleSelect(f.path)}
                className={`p-3 flex items-center gap-3 cursor-pointer transition-colors ${selected.has(f.path) ? "bg-amber-50 dark:bg-amber-900/10" : "hover:bg-gray-50 dark:hover:bg-gray-750"}`}>
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${selected.has(f.path) ? "bg-amber-500 border-amber-500 text-white text-[10px]" : "border-gray-300 dark:border-gray-600"}`}>
                  {selected.has(f.path) && "✓"}
                </div>
                {isImage(f) ? (
                  <img src={f.url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" loading="lazy" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xl shrink-0">📄</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{f.name}</p>
                  <p className="text-xs text-gray-400">{formatBytes(f.size)} · {f.contentType.split("/")[1]?.toUpperCase() ?? f.contentType}</p>
                </div>
                <p className="text-xs text-gray-400 shrink-0 hidden sm:block">{new Date(f.createdAt).toLocaleDateString()}</p>
                <div className="flex gap-1.5 shrink-0 ml-2" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setPreview(f)} className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm hover:bg-gray-200 dark:hover:bg-gray-600">👁️</button>
                  <a href={f.url} download target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm hover:bg-gray-200 dark:hover:bg-gray-600">⬇️</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setPreview(null)}>
          <div className="relative max-w-3xl w-full" onClick={e => e.stopPropagation()}>
            <button onClick={() => setPreview(null)} className="absolute -top-10 right-0 text-white/70 hover:text-white text-2xl font-bold">×</button>
            {isImage(preview) ? (
              <img src={preview.url} alt={preview.name} className="w-full max-h-[80vh] object-contain rounded-2xl" />
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
                <p className="text-4xl mb-4">📄</p>
                <p className="font-bold text-gray-900 dark:text-white">{preview.name}</p>
              </div>
            )}
            <div className="mt-3 flex items-center justify-between text-white/70 text-sm">
              <span>{preview.name}</span>
              <div className="flex gap-3">
                <span>{formatBytes(preview.size)}</span>
                <button onClick={() => { navigator.clipboard.writeText(preview.url); }} className="text-amber-400 hover:text-amber-300">📋 Copy URL</button>
                <a href={preview.url} download target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:text-amber-300">⬇️ Download</a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
