import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft, MapPin, Phone, Star, Share2, Calendar,
  Users, CheckCircle2, X, Send, AlertCircle, ExternalLink,
  Wifi, Car, Coffee, Utensils, Tag, Building2,
} from "lucide-react";
import { api, type SbHotel, type SbRestaurant, type SbPlace, type SbTaxi, type SbReview } from "@/lib/api";
import { useApp } from "@/context/AppContext";

type EntityType = "hotel" | "restaurant" | "place" | "taxi";

interface Props {
  id: string;
  type: EntityType;
}

const TYPE_CONFIG = {
  hotel:      { icon: "🏨", color: "from-blue-400 to-indigo-500",   label: "Hotel",       bg: "bg-blue-50 dark:bg-blue-900/20" },
  restaurant: { icon: "🍽️", color: "from-rose-400 to-pink-500",    label: "Restaurant",  bg: "bg-rose-50 dark:bg-rose-900/20" },
  place:      { icon: "🏛️", color: "from-amber-400 to-orange-500", label: "Attraction",  bg: "bg-amber-50 dark:bg-amber-900/20" },
  taxi:       { icon: "🚕", color: "from-yellow-400 to-amber-500", label: "Taxi",        bg: "bg-yellow-50 dark:bg-yellow-900/20" },
};

const FALLBACKS: Record<EntityType, string> = {
  hotel:      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80",
  restaurant: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80",
  place:      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=80",
  taxi:       "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=1200&q=80",
};

function ReviewCard({ review }: { review: SbReview }) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
            {(review.reviewer_name || "A")[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">{review.reviewer_name || "Anonymous"}</p>
            <p className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} size={14} className={s <= review.rating ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-600"} />
          ))}
        </div>
      </div>
      {review.comment && <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{review.comment}</p>}
    </div>
  );
}

export default function SbDetailPage({ id, type }: Props) {
  const { t } = useTranslation();
  const { user, token } = useApp();
  const [,] = useLocation();
  const navigate = (path: string | number) => {
    if (typeof path === "number") window.history.go(path);
    else window.location.href = path;
  };
  const cfg = TYPE_CONFIG[type];

  const [item, setItem] = useState<SbHotel | SbRestaurant | SbPlace | SbTaxi | null>(null);
  const [reviews, setReviews] = useState<SbReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewHover, setReviewHover] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Booking modal
  const [showBooking, setShowBooking] = useState(false);
  const [bookForm, setBookForm] = useState({
    guest_name: user?.name || "",
    guest_phone: user?.phone || "",
    check_in: "",
    check_out: "",
    guests: 1,
    notes: "",
  });
  const [booking, setBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    setLoading(true);
    const fetchItem = async () => {
      try {
        let data: any;
        if (type === "hotel") data = await api.sb.hotels.get(id);
        else if (type === "restaurant") data = await api.sb.restaurants.get(id);
        else if (type === "place") data = await api.sb.places.get(id);
        else data = await api.sb.taxis.get(id);
        setItem(data);
        const rev = await api.sb.reviews.list(id, type);
        setReviews(rev);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, type]);

  const getName = () => {
    if (!item) return "";
    if (type === "hotel") return (item as SbHotel).hotel_name;
    if (type === "taxi") return (item as SbTaxi).driver_name;
    return (item as SbRestaurant | SbPlace).name;
  };

  const getImage = () => {
    if (type === "taxi" || !item) return null;
    return (item as any).image_url;
  };

  const getLat = () => type === "place" ? (item as SbPlace)?.latitude : null;
  const getLng = () => type === "place" ? (item as SbPlace)?.longitude : null;
  const getPhone = () => (item as any)?.phone;
  const getAddress = () => (item as any)?.address;
  const getDescription = () => (item as any)?.description;
  const getCity = () => (item as any)?.city;

  const avgRating = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { setReviewError("Please log in to leave a review"); return; }
    setSubmittingReview(true);
    setReviewError("");
    try {
      const rev = await api.sb.reviews.create({
        place_id: id, place_type: type,
        rating: reviewRating, comment: reviewComment,
        reviewer_name: user?.name || "Anonymous",
      });
      setReviews((prev) => [rev, ...prev]);
      setReviewComment("");
      setReviewRating(5);
      setShowReviewForm(false);
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err: any) {
      setReviewError(err.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { setBookingError("Please log in to make a booking"); return; }
    setBooking(true);
    setBookingError("");
    try {
      const price = type === "hotel" && (item as SbHotel).price && bookForm.check_in && bookForm.check_out
        ? (() => {
            const d1 = new Date(bookForm.check_in), d2 = new Date(bookForm.check_out);
            const nights = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / 86400000));
            return (item as SbHotel).price! * nights * bookForm.guests;
          })()
        : null;
      await api.sb.bookings.create({
        place_id: id,
        place_type: type,
        place_name: getName(),
        check_in: bookForm.check_in || null,
        check_out: bookForm.check_out || null,
        guests: bookForm.guests,
        total_price: price,
        notes: bookForm.notes,
        guest_name: bookForm.guest_name,
        guest_phone: bookForm.guest_phone,
      });
      setBookingSuccess(true);
      setTimeout(() => { setShowBooking(false); setBookingSuccess(false); }, 3000);
    } catch (err: any) {
      setBookingError(err.message || "Failed to submit booking");
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (notFound || !item) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="text-6xl">😕</div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Not Found</h2>
        <p className="text-gray-500">This listing doesn't exist or has been removed.</p>
        <button onClick={() => navigate(-1)} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold">Go Back</button>
      </div>
    );
  }

  const lat = getLat(), lng = getLng();
  const mapUrl = lat && lng
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01}%2C${lat - 0.01}%2C${lng + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}`
    : getCity()
    ? `https://www.openstreetmap.org/export/embed.html?bbox=&layer=mapnik&q=${encodeURIComponent(getCity() + ", Algeria")}`
    : null;

  const externalMapUrl = lat && lng
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(getName() + " " + getCity() + " Algeria")}`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero */}
      <div className="relative h-72 sm:h-96 lg:h-[480px] bg-gray-900 overflow-hidden">
        {type !== "taxi" ? (
          <img
            src={imgError || !getImage() ? FALLBACKS[type] : getImage()!}
            alt={getName()}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover opacity-80"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${cfg.color} flex items-center justify-center`}>
            <span className="text-8xl">🚕</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Top bar */}
        <div className="absolute top-0 start-0 end-0 flex items-center justify-between p-4 sm:p-6">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white px-3 py-2 rounded-xl font-semibold text-sm transition-all">
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex gap-2">
            <button onClick={handleShare}
              className="flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white px-3 py-2 rounded-xl font-semibold text-sm transition-all">
              <Share2 size={16} />
              {copied ? "Copied!" : "Share"}
            </button>
          </div>
        </div>

        {/* Bottom info overlay */}
        <div className="absolute bottom-0 start-0 end-0 p-5 sm:p-8">
          <span className={`inline-flex items-center gap-1.5 bg-gradient-to-r ${cfg.color} text-white text-xs font-bold px-3 py-1.5 rounded-full mb-3`}>
            {cfg.icon} {cfg.label}
            {type === "hotel" && (item as SbHotel).stars && <span>{"★".repeat((item as SbHotel).stars!)}</span>}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-1">{getName()}</h1>
          <div className="flex flex-wrap items-center gap-3 text-white/80 text-sm">
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-amber-400" />{getCity()}</span>
            {reviews.length > 0 && (
              <span className="flex items-center gap-1.5">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                {avgRating.toFixed(1)} ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
              </span>
            )}
            {type === "restaurant" && (item as SbRestaurant).type && (
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{(item as SbRestaurant).type}</span>
            )}
            {type === "place" && (item as SbPlace).category && (
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{(item as SbPlace).category}</span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column — main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick info bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {getCity() && (
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 flex items-center gap-3">
                <MapPin size={20} className="text-amber-500 shrink-0" />
                <div><p className="text-xs text-gray-400 font-medium">City</p><p className="font-bold text-gray-900 dark:text-white text-sm">{getCity()}</p></div>
              </div>
            )}
            {getPhone() && (
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 flex items-center gap-3">
                <Phone size={20} className="text-green-500 shrink-0" />
                <div><p className="text-xs text-gray-400 font-medium">Phone</p><a href={`tel:${getPhone()}`} className="font-bold text-green-600 dark:text-green-400 text-sm hover:underline">{getPhone()}</a></div>
              </div>
            )}
            {type === "hotel" && (item as SbHotel).price && (
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 flex items-center gap-3">
                <Tag size={20} className="text-blue-500 shrink-0" />
                <div><p className="text-xs text-gray-400 font-medium">Price</p><p className="font-bold text-blue-600 dark:text-blue-400 text-sm">{(item as SbHotel).price!.toLocaleString()} DZD</p></div>
              </div>
            )}
            {type === "restaurant" && (item as SbRestaurant).rating && (
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 flex items-center gap-3">
                <Star size={20} className="fill-amber-400 text-amber-400 shrink-0" />
                <div><p className="text-xs text-gray-400 font-medium">Rating</p><p className="font-bold text-gray-900 dark:text-white text-sm">{(item as SbRestaurant).rating!.toFixed(1)} / 5</p></div>
              </div>
            )}
            {type === "taxi" && (item as SbTaxi).car_type && (
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 flex items-center gap-3">
                <Car size={20} className="text-yellow-500 shrink-0" />
                <div><p className="text-xs text-gray-400 font-medium">Vehicle</p><p className="font-bold text-gray-900 dark:text-white text-sm">{(item as SbTaxi).car_type}</p></div>
              </div>
            )}
            {type === "taxi" && (
              <div className={`bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 flex items-center gap-3`}>
                <div className={`w-3 h-3 rounded-full ${(item as SbTaxi).is_available ? "bg-green-500" : "bg-red-500"} shrink-0`} />
                <div><p className="text-xs text-gray-400 font-medium">Status</p><p className={`font-bold text-sm ${(item as SbTaxi).is_available ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>{(item as SbTaxi).is_available ? "Available" : "Busy"}</p></div>
              </div>
            )}
          </div>

          {/* Description */}
          {getDescription() && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-6">
              <h2 className="font-extrabold text-gray-900 dark:text-white text-xl mb-3">About</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{getDescription()}</p>
            </div>
          )}

          {/* Address */}
          {getAddress() && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-6">
              <h2 className="font-extrabold text-gray-900 dark:text-white text-xl mb-3 flex items-center gap-2"><MapPin size={20} className="text-amber-500" /> Address</h2>
              <p className="text-gray-600 dark:text-gray-400">{getAddress()}</p>
              <a href={externalMapUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                <ExternalLink size={14} /> Open in Google Maps
              </a>
            </div>
          )}

          {/* Map */}
          {mapUrl && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
              <div className="p-4 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
                <h2 className="font-extrabold text-gray-900 dark:text-white flex items-center gap-2"><MapPin size={18} className="text-amber-500" /> Location</h2>
                <a href={externalMapUrl} target="_blank" rel="noopener noreferrer"
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">
                  <ExternalLink size={12} /> Google Maps
                </a>
              </div>
              <iframe
                src={mapUrl}
                className="w-full h-64"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                title={`Map of ${getName()}`}
              />
            </div>
          )}

          {/* Reviews */}
          <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-extrabold text-gray-900 dark:text-white text-xl">Reviews</h2>
                {reviews.length > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((s) => <Star key={s} size={16} className={s <= Math.round(avgRating) ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-600"} />)}
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white">{avgRating.toFixed(1)}</span>
                    <span className="text-sm text-gray-400">({reviews.length})</span>
                  </div>
                )}
              </div>
              {token && !showReviewForm && (
                <button onClick={() => setShowReviewForm(true)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-all">
                  + Write a Review
                </button>
              )}
            </div>

            {/* Review success */}
            {reviewSuccess && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl mb-4 text-green-700 dark:text-green-400 text-sm font-semibold">
                <CheckCircle2 size={18} /> Review submitted successfully!
              </motion.div>
            )}

            {/* Add review form */}
            <AnimatePresence>
              {showReviewForm && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="mb-5 p-5 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900 dark:text-white">Your Review</h3>
                    <button onClick={() => setShowReviewForm(false)}><X size={18} className="text-gray-400 hover:text-gray-600" /></button>
                  </div>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Rating</p>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map((s) => (
                          <button key={s} type="button"
                            onMouseEnter={() => setReviewHover(s)}
                            onMouseLeave={() => setReviewHover(0)}
                            onClick={() => setReviewRating(s)}
                            className="transition-transform hover:scale-110">
                            <Star size={28} className={(reviewHover || reviewRating) >= s ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-600"} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none text-sm"
                    />
                    {reviewError && <p className="text-sm text-red-500">{reviewError}</p>}
                    <button type="submit" disabled={submittingReview}
                      className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-70 text-white rounded-xl font-bold text-sm transition-all">
                      <Send size={14} /> {submittingReview ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {!token && (
              <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl flex items-center gap-3 text-sm text-gray-500">
                <AlertCircle size={16} className="text-amber-500 shrink-0" />
                <span><Link href="/login" className="text-amber-600 dark:text-amber-400 font-bold hover:underline">Log in</Link> to leave a review</span>
              </div>
            )}

            {reviews.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <Star size={32} className="mx-auto mb-2 opacity-30" />
                <p>No reviews yet. Be the first!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
              </div>
            )}
          </div>
        </div>

        {/* Right column — action card */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-6 sticky top-24">
            <h3 className="font-extrabold text-gray-900 dark:text-white text-lg mb-4">
              {type === "taxi" ? "Contact Driver" : `Book ${cfg.label}`}
            </h3>

            {type === "hotel" && (item as SbHotel).price && (
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-center">
                <p className="text-xs text-gray-500 mb-0.5">Starting from</p>
                <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{(item as SbHotel).price!.toLocaleString()} <span className="text-sm font-bold">DZD</span></p>
                <p className="text-xs text-gray-400">per night</p>
              </div>
            )}

            {type === "taxi" && getPhone() ? (
              <div className="space-y-3">
                <a href={`tel:${getPhone()}`}
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-bold transition-all">
                  <Phone size={18} /> Call Driver
                </a>
                <a href={`https://wa.me/${getPhone()?.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-2xl font-bold transition-all text-sm">
                  WhatsApp
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {getPhone() && (
                  <a href={`tel:${getPhone()}`}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-700 dark:text-green-400 rounded-2xl font-bold text-sm border border-green-200 dark:border-green-800 transition-all">
                    <Phone size={16} /> Call {getPhone()}
                  </a>
                )}
                {type !== "taxi" && (
                  <button
                    onClick={() => token ? setShowBooking(true) : navigate("/login")}
                    className={`w-full py-3.5 bg-gradient-to-r ${cfg.color} text-white rounded-2xl font-bold shadow-lg transition-all hover:opacity-90 hover:shadow-xl flex items-center justify-center gap-2`}
                  >
                    <Calendar size={18} /> Book Now
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Instant confirmation</div>
              <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Free cancellation</div>
              <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Best price guarantee</div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBooking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowBooking(false); }}>
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
              className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-extrabold text-gray-900 dark:text-white text-xl">Book — {getName()}</h2>
                <button onClick={() => setShowBooking(false)}><X size={22} className="text-gray-400 hover:text-gray-600" /></button>
              </div>
              <div className="p-6">
                {bookingSuccess ? (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                    <div className="text-5xl mb-4">🎉</div>
                    <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">Booking Confirmed!</h3>
                    <p className="text-gray-500 text-sm">Your request has been submitted. The partner will contact you soon.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleBooking} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Your Name</label>
                        <input value={bookForm.guest_name} onChange={(e) => setBookForm((f) => ({ ...f, guest_name: e.target.value }))}
                          placeholder="Full name" required
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Phone</label>
                        <input value={bookForm.guest_phone} onChange={(e) => setBookForm((f) => ({ ...f, guest_phone: e.target.value }))}
                          placeholder="+213 ..." type="tel"
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                      </div>
                    </div>
                    {(type === "hotel") && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Check-in</label>
                          <input type="date" value={bookForm.check_in} onChange={(e) => setBookForm((f) => ({ ...f, check_in: e.target.value }))}
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Check-out</label>
                          <input type="date" value={bookForm.check_out} onChange={(e) => setBookForm((f) => ({ ...f, check_out: e.target.value }))}
                            min={bookForm.check_in || new Date().toISOString().split("T")[0]}
                            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                        </div>
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">
                        <Users size={12} className="inline me-1" />Guests
                      </label>
                      <input type="number" value={bookForm.guests} onChange={(e) => setBookForm((f) => ({ ...f, guests: Number(e.target.value) }))}
                        min={1} max={20}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Notes (optional)</label>
                      <textarea value={bookForm.notes} onChange={(e) => setBookForm((f) => ({ ...f, notes: e.target.value }))}
                        placeholder="Special requests, room type preference, etc."
                        rows={2}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" />
                    </div>
                    {type === "hotel" && (item as SbHotel).price && bookForm.check_in && bookForm.check_out && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-center">
                        <p className="text-xs text-gray-500">Estimated Total</p>
                        <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
                          {(() => {
                            const d1 = new Date(bookForm.check_in), d2 = new Date(bookForm.check_out);
                            const nights = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / 86400000));
                            return ((item as SbHotel).price! * nights * bookForm.guests).toLocaleString();
                          })()} DZD
                        </p>
                      </div>
                    )}
                    {bookingError && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{bookingError}</p>}
                    <button type="submit" disabled={booking}
                      className={`w-full py-4 bg-gradient-to-r ${cfg.color} text-white rounded-2xl font-extrabold text-base shadow-lg disabled:opacity-70 transition-all hover:opacity-90`}>
                      {booking ? "Booking..." : "Confirm Booking"}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
