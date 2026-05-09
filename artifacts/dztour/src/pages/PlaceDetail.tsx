import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { api, type ApiListing, type ApiReview } from "@/lib/api";

const TYPE_GRADIENTS: Record<string, string> = {
  attraction: "from-amber-400 via-orange-400 to-red-400",
  restaurant: "from-rose-400 via-pink-400 to-orange-400",
  hotel: "from-blue-400 via-indigo-400 to-purple-400",
  car_rental: "from-teal-400 via-cyan-400 to-blue-400",
  taxi: "from-yellow-400 via-amber-400 to-orange-400",
  guide: "from-emerald-400 via-teal-400 to-cyan-400",
  airbnb: "from-pink-400 via-rose-400 to-red-400",
  emergency: "from-red-400 via-rose-400 to-pink-400",
};
const TYPE_ICONS: Record<string, string> = {
  attraction: "🏛️", restaurant: "🍽️", hotel: "🏨", car_rental: "🚗",
  taxi: "🚕", guide: "🧭", airbnb: "🏠", emergency: "🚑",
};

interface Props { id: string; }

export default function PlaceDetail({ id }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "en" | "fr" | "ar";
  const { isFavorite, toggleFavorite, user, token } = useApp();
  const [, navigate] = useLocation();

  const [listing, setListing] = useState<ApiListing | null>(null);
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [showBooking, setShowBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({ checkIn: "", checkOut: "", guests: 1, notes: "" });
  const [booking, setBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const numId = parseInt(id);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isNaN(numId)) { setNotFound(true); setLoading(false); return; }
    Promise.all([
      api.listings.get(numId),
      api.reviews.list(numId),
    ]).then(([l, r]) => {
      setListing(l);
      setReviews(r);
    }).catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const getName = (l: ApiListing) => lang === "fr" ? l.nameFr : lang === "ar" ? l.nameAr : l.nameEn;
  const getAddr = (l: ApiListing) => lang === "fr" ? l.addressFr : lang === "ar" ? l.addressAr : l.addressEn;
  const getDesc = (l: ApiListing) => lang === "fr" ? l.descFr : lang === "ar" ? l.descAr : l.descEn;

  const submitReview = async () => {
    if (!token) { navigate("/login"); return; }
    if (!newReview.comment.trim()) return;
    setSubmittingReview(true);
    setReviewError("");
    try {
      const r = await api.reviews.create(numId, newReview.rating, newReview.comment);
      setReviews((prev) => [r, ...prev]);
      setNewReview({ rating: 5, comment: "" });
      setShowReviewForm(false);
    } catch (err: any) {
      setReviewError(err.message || "Failed to post review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const submitBooking = async () => {
    if (!token) { navigate("/login"); return; }
    setBooking(true);
    setBookingError("");
    try {
      let total: number | undefined;
      if (listing?.priceFrom && bookingForm.checkIn && bookingForm.checkOut) {
        const days = Math.max(1, Math.ceil((new Date(bookingForm.checkOut).getTime() - new Date(bookingForm.checkIn).getTime()) / 86400000));
        total = listing.priceFrom * days * bookingForm.guests;
      }
      await api.bookings.create({
        listingId: numId,
        checkIn: bookingForm.checkIn || undefined,
        checkOut: bookingForm.checkOut || undefined,
        guests: bookingForm.guests,
        notes: bookingForm.notes || undefined,
        totalPrice: total,
      });
      setBookingSuccess(true);
      setShowBooking(false);
    } catch (err: any) {
      setBookingError(err.message || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full" />
    </div>
  );

  if (notFound || !listing) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🗺️</div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Place not found</h2>
        <button onClick={() => navigate("/")} className="text-amber-600 hover:underline">{t("common.back")} to Home</button>
      </div>
    </div>
  );

  const fav = isFavorite(listing.id);
  const avgRating = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : listing.rating;
  const mapsUrl = listing.lat && listing.lng ? `https://maps.google.com/?q=${listing.lat},${listing.lng}` : `https://maps.google.com/?q=${encodeURIComponent(listing.city + ", Algeria")}`;

  const BOOKABLE = ["hotel", "airbnb", "guide", "car_rental", "taxi", "restaurant"];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
      {/* Hero */}
      <div className={`relative h-72 sm:h-96 ${listing.imageUrl ? "" : `bg-gradient-to-br ${TYPE_GRADIENTS[listing.type] ?? "from-gray-400 to-gray-500"}`}`}>
        {listing.imageUrl ? (
          <img src={listing.imageUrl} alt={getName(listing)} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-8xl opacity-30">{TYPE_ICONS[listing.type]}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/20" />

        <button
          onClick={() => navigate(-1 as any)}
          className="absolute top-20 start-4 sm:top-6 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white border border-white/30 hover:bg-white/30 transition-all"
        >
          <svg className="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="absolute top-20 end-4 sm:top-6 flex gap-2">
          <button onClick={() => toggleFavorite(listing.id)} className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 transition-all">
            <svg className={`w-5 h-5 transition-all ${fav ? "fill-red-400 stroke-red-400" : "fill-none stroke-white"}`} strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button onClick={handleShare} className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 transition-all">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </button>
        </div>

        {copied && (
          <div className="absolute top-32 end-4 sm:top-20 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg">{t("common.share")}</div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <span className="inline-block text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full mb-2 border border-white/30">
            {listing.city} • {listing.type.replace("_", " ")}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">{getName(listing)}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        {/* Stats card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-5 mb-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <svg className="w-5 h-5 fill-amber-400" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                <span className="text-xl font-extrabold text-gray-900 dark:text-white">{avgRating.toFixed(1)}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t("place.rating")}</p>
            </div>
            <div className="text-center border-x border-gray-100 dark:border-gray-700">
              <p className="text-xl font-extrabold text-gray-900 dark:text-white mb-1">{listing.reviewCount + reviews.length}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t("place.reviews")}</p>
            </div>
            <div className="text-center">
              {listing.priceFrom ? (
                <>
                  <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mb-1">{listing.priceFrom.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">DZD / night</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-emerald-500 mb-1">{t("place.openNow")}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{listing.openingHours ?? "24h"}</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Booking success */}
        {bookingSuccess && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl flex items-center gap-3">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-bold text-green-700 dark:text-green-400">Booking Confirmed!</p>
              <p className="text-sm text-green-600 dark:text-green-500">Your booking is pending confirmation. <button onClick={() => navigate("/bookings")} className="underline font-semibold">View my bookings</button></p>
            </div>
          </motion.div>
        )}

        {/* Tags */}
        {listing.tags && listing.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {listing.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-xs font-semibold rounded-full border border-amber-200 dark:border-amber-800">{tag}</span>
            ))}
          </div>
        )}

        {/* Description */}
        {getDesc(listing) && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">About</h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{getDesc(listing)}</p>
          </div>
        )}

        {/* Info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {listing.openingHours && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">{t("place.openHours")}</h3>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">{listing.openingHours}</span>
              </div>
            </div>
          )}
          {getAddr(listing) && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Address</h3>
              <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                <span className="text-sm">{getAddr(listing)}</span>
              </div>
            </div>
          )}
          {listing.phone && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Phone</h3>
              <a href={`tel:${listing.phone}`} className="flex items-center gap-2 text-amber-600 dark:text-amber-400 hover:underline">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="text-sm font-medium">{listing.phone}</span>
              </a>
            </div>
          )}
          {listing.amenities && listing.amenities.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-1.5">
                {listing.amenities.map((a) => (
                  <span key={a} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">{a}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mb-8">
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-amber-500/30 active:scale-[0.99]">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            {t("place.directions")}
          </a>
          {BOOKABLE.includes(listing.type) && !bookingSuccess && (
            <button onClick={() => token ? setShowBooking(true) : navigate("/login")} className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all shadow-md active:scale-[0.99]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Book Now
            </button>
          )}
          <button onClick={() => toggleFavorite(listing.id)} className={`flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold transition-all border ${fav ? "bg-red-50 dark:bg-red-900/20 text-red-500 border-red-200 dark:border-red-800" : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700"}`}>
            <svg className={`w-5 h-5 ${fav ? "fill-red-400 stroke-red-400" : "fill-none stroke-current"}`} strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            {fav ? t("place.saved") : t("place.save")}
          </button>
        </div>

        {/* Booking Modal */}
        <AnimatePresence>
          {showBooking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Book {getName(listing)}</h3>
                    <button onClick={() => setShowBooking(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-all">✕</button>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Check-in</label>
                        <input type="date" value={bookingForm.checkIn} onChange={(e) => setBookingForm((f) => ({ ...f, checkIn: e.target.value }))} min={new Date().toISOString().split("T")[0]} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Check-out</label>
                        <input type="date" value={bookingForm.checkOut} onChange={(e) => setBookingForm((f) => ({ ...f, checkOut: e.target.value }))} min={bookingForm.checkIn || new Date().toISOString().split("T")[0]} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Guests</label>
                      <input type="number" min={1} max={20} value={bookingForm.guests} onChange={(e) => setBookingForm((f) => ({ ...f, guests: parseInt(e.target.value) || 1 }))} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Notes (optional)</label>
                      <textarea value={bookingForm.notes} onChange={(e) => setBookingForm((f) => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Any special requests..." className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" />
                    </div>
                    {listing.priceFrom && bookingForm.checkIn && bookingForm.checkOut && (
                      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Price per night</span>
                          <span className="font-semibold">{listing.priceFrom.toLocaleString()} DZD</span>
                        </div>
                        {(() => {
                          const days = Math.max(1, Math.ceil((new Date(bookingForm.checkOut).getTime() - new Date(bookingForm.checkIn).getTime()) / 86400000));
                          const total = listing.priceFrom! * days * bookingForm.guests;
                          return (
                            <>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600 dark:text-gray-400">{days} nights × {bookingForm.guests} guests</span>
                              </div>
                              <div className="flex justify-between border-t border-amber-200 dark:border-amber-700 pt-2 mt-2">
                                <span className="font-bold text-gray-900 dark:text-white">Total</span>
                                <span className="font-extrabold text-amber-600 dark:text-amber-400">{total.toLocaleString()} DZD</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}
                    {bookingError && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{bookingError}</p>}
                    <button onClick={submitBooking} disabled={booking} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white rounded-xl font-bold transition-all">
                      {booking ? "Booking..." : "Confirm Booking"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reviews */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t("place.comments")} ({reviews.length})</h2>
            <button onClick={() => token ? setShowReviewForm(!showReviewForm) : navigate("/login")} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition-all">
              {t("place.addComment")}
            </button>
          </div>

          <AnimatePresence>
            {showReviewForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 mb-5">
                <div className="mb-3">
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 block">{t("place.yourRating")}</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setNewReview((r) => ({ ...r, rating: star }))}>
                        <svg className={`w-7 h-7 transition-all ${star <= newReview.rating ? "fill-amber-400" : "fill-gray-200 dark:fill-gray-700"}`} viewBox="0 0 24 24">
                          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
                <textarea value={newReview.comment} onChange={(e) => setNewReview((r) => ({ ...r, comment: e.target.value }))} placeholder={t("place.yourComment")} rows={3} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none mb-3" />
                {reviewError && <p className="text-sm text-red-500 mb-2">{reviewError}</p>}
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setShowReviewForm(false)} className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 transition-colors">Cancel</button>
                  <button onClick={submitReview} disabled={submittingReview} className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-70">
                    {submittingReview ? "Posting..." : t("place.submitComment")}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {reviews.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-8 text-center">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{t("place.noComments")}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <motion.div key={review.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {review.user.name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{review.user.name}</p>
                        <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <svg key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "fill-amber-400" : "fill-gray-200 dark:fill-gray-700"}`} viewBox="0 0 24 24">
                          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  {review.comment && <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{review.comment}</p>}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
