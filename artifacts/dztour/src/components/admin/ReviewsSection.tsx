import { useState, useEffect, useCallback } from "react";
import { adminRequest, Spinner, EmptyState, SearchBar, ActionBtn } from "./shared";

interface Review {
  id: string;
  user_name?: string;
  rating: number;
  comment?: string;
  place_type?: string;
  place_id?: string;
  created_at: string;
}

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<Review[]>("/sb/reviews");
      setReviews(data);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const deleteReview = async (id: string) => {
    if (!confirm("Delete this review? This is permanent.")) return;
    setDeleting(id);
    try {
      await adminRequest(`/sb/reviews/${id}`, { method: "DELETE" });
      setReviews(prev => prev.filter(r => r.id !== id));
    } catch (e: any) { alert(e.message); }
    finally { setDeleting(null); }
  };

  const filtered = reviews.filter(r => {
    const matchSearch = !search || (r.user_name ?? "").toLowerCase().includes(search.toLowerCase()) || (r.comment ?? "").toLowerCase().includes(search.toLowerCase());
    const matchRating = ratingFilter === 0 || r.rating === ratingFilter;
    return matchSearch && matchRating;
  });

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "–";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-4 text-white">
          <div className="text-2xl font-extrabold">{reviews.length}</div>
          <div className="text-white/80 text-sm">Total Reviews</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-400 to-amber-500 rounded-2xl p-4 text-white">
          <div className="text-2xl font-extrabold">⭐ {avgRating}</div>
          <div className="text-white/80 text-sm">Average Rating</div>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-extrabold">{reviews.filter(r => r.rating <= 2).length}</div>
          <div className="text-white/80 text-sm">Low Ratings (≤2)</div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700 space-y-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search reviews…" />
          <div className="flex gap-1.5 flex-wrap">
            <button onClick={() => setRatingFilter(0)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${ratingFilter === 0 ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"}`}>All ratings</button>
            {[5, 4, 3, 2, 1].map(r => (
              <button key={r} onClick={() => setRatingFilter(r)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${ratingFilter === r ? "bg-amber-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"}`}>
                {"⭐".repeat(r)} ({reviews.filter(rv => rv.rating === r).length})
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Spinner size={8} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="⭐" title="No reviews found" />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(r => (
              <div key={r.id} className="p-4 flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {(r.user_name ?? "A")[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{r.user_name ?? "Anonymous"}</p>
                    {r.place_type && <span className="text-[11px] text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">{r.place_type}</span>}
                    <span className="text-[11px] text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-0.5 my-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={i < r.rating ? "text-amber-400 text-sm" : "text-gray-200 dark:text-gray-700 text-sm"}>★</span>
                    ))}
                  </div>
                  {r.comment && <p className="text-sm text-gray-600 dark:text-gray-400 italic">{r.comment}</p>}
                </div>
                <ActionBtn onClick={() => deleteReview(r.id)} disabled={deleting === r.id} variant="danger" size="xs">
                  {deleting === r.id ? <Spinner size={3} /> : "🗑️ Delete"}
                </ActionBtn>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
