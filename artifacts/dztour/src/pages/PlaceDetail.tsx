import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Share2, ArrowLeft, Star, MapPin, Clock, Phone,
  Navigation, Calendar, MessageCircle, CheckCircle2,
  Landmark, UtensilsCrossed, Hotel, Car, Compass, Home as HomeIcon,
  AlertCircle, Wifi, Tag,
} from "lucide-react";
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
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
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
          <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
        </button>

        <div className="absolute top-20 end-4 sm:top-6 flex gap-2">
          <button onClick={() => toggleFavorite(listing.id)} className={`w-10 h-10 backdrop-blur-sm rounded-full flex items-center justify-center border transition-all ${fav ? "bg-red-500/90 border-red-400" : "bg-white/20 border-white/30 hover:bg-white/30"}`}>
            <Heart className={`w-5 h-5 transition-all ${fav ? "fill-white text-white" : "fill-none text-white"}`} />
          </button>
          <button onClick={handleShare} className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 transition-all">
            <Share2 className="w-5 h-5 text-white" />
          </button>
        </div>

        {copied && (
          <div className="absolute top-32 end-4 sm:top-20 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg">{t("common.share")}</div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full mb-2 border border-white/30">
            <MapPin className="w-3 h-3" />{listing.city} • {listing.type.replace("_", " ")}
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
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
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
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-amber-500" />{t("place.openHours")}</h3>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <span className="text-sm">{listing.openingHours}</span>
              </div>
            </div>
          )}
          {getAddr(listing) && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-amber-500" />Address</h3>
              <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                <span className="text-sm">{getAddr(listing)}</span>
              </div>
            </div>
          )}
          {listing.phone && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><Phone className="w-4 h-4 text-amber-500" />Phone</h3>
              <a href={`tel:${listing.phone}`} className="flex items-center gap-2 text-amber-600 dark:text-amber-400 hover:underline">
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
            <Navigation className="w-5 h-5" />
            {t("place.directions")}
          </a>
          {BOOKABLE.includes(listing.type) && !bookingSuccess && (
            <button onClick={() => token ? setShowBooking(true) : navigate("/login")} className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all shadow-md active:scale-[0.99]">
              <Calendar className="w-5 h-5" />
              Book Now
            </button>
          )}
          <button onClick={() => toggleFavorite(listing.id)} className={`flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold transition-all border ${fav ? "bg-red-50 dark:bg-red-900/20 text-red-500 border-red-200 dark:border-red-800" : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700"}`}>
            <Heart className={`w-5 h-5 ${fav ? "fill-red-400 text-red-400" : "fill-none"}`} />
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
                        <Star className={`w-7 h-7 transition-all ${star <= newReview.rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"}`} />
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
              <div className="flex justify-center mb-3"><MessageCircle className="w-10 h-10 text-gray-300 dark:text-gray-600" /></div>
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
                        <Star key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"}`} />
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
