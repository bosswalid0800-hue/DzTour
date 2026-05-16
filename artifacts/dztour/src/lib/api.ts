const API = `/api`;

function getToken(): string | null {
  return localStorage.getItem("dztour_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

async function upload(path: string, file: File, folder = "general"): Promise<{ url: string; path: string }> {
  const token = getToken();
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Upload failed" }));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface ApiListing {
  id: number;
  businessId?: number | null;
  type: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  descEn?: string;
  descFr?: string;
  descAr?: string;
  city: string;
  addressEn?: string;
  addressFr?: string;
  addressAr?: string;
  lat?: number;
  lng?: number;
  rating: number;
  reviewCount: number;
  priceFrom?: number | null;
  priceTo?: number | null;
  currency?: string;
  imageUrl: string;
  images?: string[];
  phone?: string | null;
  website?: string | null;
  openingHours?: string | null;
  amenities?: string[];
  tags?: string[];
  isFeatured?: boolean;
  status: string;
  createdAt: string;
}

export interface ApiBooking {
  id: number;
  listingId: number;
  status: string;
  checkIn?: string | null;
  checkOut?: string | null;
  guests: number;
  totalPrice?: number | null;
  currency: string;
  notes?: string | null;
  listingName: string;
  listingType: string;
  listingImage?: string | null;
  listingCity: string;
  createdAt: string;
}

export interface ApiReview {
  id: number;
  rating: number;
  comment?: string | null;
  createdAt: string;
  user: { id: number; name: string; avatarUrl?: string | null };
}

export interface ApiPayment {
  id: number;
  userId?: number | null;
  name: string;
  email: string;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  method: string;
  transactionRef: string;
  status: "pending" | "confirmed" | "rejected";
  notes?: string | null;
  adminNote?: string | null;
  createdAt: string;
}

export interface SbPartner {
  id: string;
  user_id: number;
  business_name: string;
  category: string;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  city?: string | null;
  address?: string | null;
  description?: string | null;
  logo?: string | null;
  images?: string[];
  website?: string | null;
  social_media?: string | null;
  working_hours?: string | null;
  price_range?: string | null;
  maps_url?: string | null;
  status: "pending" | "approved" | "rejected";
  rejection_reason?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface SbPartnerImage {
  id: string;
  partner_id: string;
  user_id: number;
  url: string;
  path: string;
  caption?: string | null;
  is_logo: boolean;
  created_at: string;
}

export interface SbPartnerStats {
  totalServices: number;
  totalHotels: number;
  totalRestaurants: number;
  totalPlaces: number;
  totalTaxis: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  earnings: number;
}

// ── Supabase entity types ───────────────────────────────────

export interface SbHotel {
  id: string;
  hotel_name: string;
  city: string;
  description?: string | null;
  price?: number | null;
  stars?: number | null;
  image_url?: string | null;
  phone?: string | null;
  address?: string | null;
  status: string;
  created_at: string;
}

export interface SbRestaurant {
  id: string;
  name: string;
  city: string;
  type?: string | null;
  description?: string | null;
  image_url?: string | null;
  rating?: number | null;
  phone?: string | null;
  address?: string | null;
  status: string;
  created_at: string;
}

export interface SbPlace {
  id: string;
  name: string;
  city: string;
  category?: string | null;
  description?: string | null;
  image_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: string;
  created_at: string;
}

export interface SbTaxi {
  id: string;
  driver_name: string;
  phone: string;
  city: string;
  car_type?: string | null;
  is_available?: boolean;
  created_at: string;
}

export interface SbReview {
  id: string;
  place_id: string;
  place_type: string;
  rating: number;
  comment?: string | null;
  reviewer_name?: string | null;
  user_id?: number | null;
  created_at: string;
}

export interface SbBooking {
  id: string;
  user_id?: number | null;
  place_id: string;
  place_type: string;
  place_name?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  guests: number;
  total_price?: number | null;
  notes?: string | null;
  guest_name?: string | null;
  guest_phone?: string | null;
  status: string;
  created_at: string;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: ApiUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (
      name: string,
      email: string,
      password: string,
      role = "user",
      partnerData?: {
        business_name?: string;
        category?: string;
        phone?: string;
        whatsapp?: string;
        city?: string;
        description?: string;
      }
    ) =>
      request<{ token: string; user: ApiUser; partner?: SbPartner | null }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role, ...partnerData }),
      }),
    me: () => request<ApiUser>("/auth/me"),
  },
  listings: {
    list: (params?: Record<string, string | number | boolean>) => {
      const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
      return request<{ data: ApiListing[]; total: number; page: number; totalPages: number }>(
        `/listings${qs}`
      );
    },
    featured: () =>
      request<{ hotels: ApiListing[]; restaurants: ApiListing[]; attractions: ApiListing[]; guides: ApiListing[] }>(
        "/listings/featured"
      ),
    get: (id: number) => request<ApiListing>(`/listings/${id}`),
    create: (data: Record<string, unknown>) =>
      request<ApiListing>("/listings", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Record<string, unknown>) =>
      request<ApiListing>(`/listings/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/listings/${id}`, { method: "DELETE" }),
    updateStatus: (id: number, status: string) =>
      request<ApiListing>(`/listings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },
  reviews: {
    list: (listingId: number) => request<ApiReview[]>(`/listings/${listingId}/reviews`),
    create: (listingId: number, rating: number, comment: string) =>
      request<ApiReview>(`/listings/${listingId}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      }),
    delete: (listingId: number, reviewId: number) =>
      request<void>(`/listings/${listingId}/reviews/${reviewId}`, { method: "DELETE" }),
  },
  bookings: {
    list: () => request<ApiBooking[]>("/bookings"),
    create: (data: Record<string, unknown>) =>
      request<ApiBooking>("/bookings", { method: "POST", body: JSON.stringify(data) }),
    get: (id: number) => request<ApiBooking>(`/bookings/${id}`),
    cancel: (id: number) =>
      request<ApiBooking>(`/bookings/${id}`, { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) }),
  },
  favorites: {
    list: () => request<Array<{ id: number; listingId: number; createdAt: string; listing: Partial<ApiListing> }>>("/favorites"),
    add: (listingId: number) => request<void>(`/favorites/${listingId}`, { method: "POST" }),
    remove: (listingId: number) => request<void>(`/favorites/${listingId}`, { method: "DELETE" }),
  },
  partner: {
    stats: () => request<{ totalListings: number; totalBookings: number; revenue: number; pendingBookings: number }>("/partner/stats"),
    listings: () => request<ApiListing[]>("/partner/listings"),
    bookings: () => request<ApiBooking[]>("/partner/bookings"),
  },
  admin: {
    stats: () =>
      request<{ totalUsers: number; totalListings: number; totalBookings: number; totalRevenue: number }>(
        "/admin/stats"
      ),
    listings: () => request<ApiListing[]>("/admin/listings"),
    bookings: () => request<ApiBooking[]>("/admin/bookings"),
    businesses: () => request<unknown[]>("/admin/businesses"),
    users: () => request<unknown[]>("/admin/users"),
    payments: () => request<ApiPayment[]>("/admin/payments"),
    updatePayment: (id: number, status: string, adminNote?: string) =>
      request<ApiPayment>(`/admin/payments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, adminNote }),
      }),
  },
  payments: {
    submit: (data: Record<string, unknown>) =>
      request<ApiPayment>("/payments", { method: "POST", body: JSON.stringify(data) }),
    list: () => request<ApiPayment[]>("/payments"),
  },

  // ── Supabase-backed content ────────────────────────────────
  sb: {
    partners: {
      me: () => request<SbPartner>("/sb/partners/me"),
      create: (data: Record<string, unknown>) =>
        request<SbPartner>("/sb/partners", { method: "POST", body: JSON.stringify(data) }),
      update: (data: Record<string, unknown>) =>
        request<SbPartner>("/sb/partners/me", { method: "PUT", body: JSON.stringify(data) }),
      stats: () => request<SbPartnerStats>("/sb/partners/stats"),
      services: () => request<{ hotels: SbHotel[]; restaurants: SbRestaurant[]; places: SbPlace[]; taxis: SbTaxi[] }>("/sb/partners/services"),
      bookings: () => request<SbBooking[]>("/sb/partners/bookings"),
      list: (status?: string) => request<SbPartner[]>(`/sb/partners${status ? `?status=${status}` : ""}`),
      updateStatus: (id: string, status: string, rejection_reason?: string) =>
        request<SbPartner>(`/sb/partners/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, rejection_reason }) }),
    },
    hotels: {
      list: (params?: Record<string, string | number>) => {
        const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
        return request<SbHotel[]>(`/sb/hotels${qs}`);
      },
      get: (id: string) => request<SbHotel>(`/sb/hotels/${id}`),
      create: (data: Record<string, unknown>) =>
        request<SbHotel>("/sb/hotels", { method: "POST", body: JSON.stringify(data) }),
      update: (id: string, data: Record<string, unknown>) =>
        request<SbHotel>(`/sb/hotels/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      delete: (id: string) => request<void>(`/sb/hotels/${id}`, { method: "DELETE" }),
    },
    restaurants: {
      list: (params?: Record<string, string | number>) => {
        const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
        return request<SbRestaurant[]>(`/sb/restaurants${qs}`);
      },
      get: (id: string) => request<SbRestaurant>(`/sb/restaurants/${id}`),
      create: (data: Record<string, unknown>) =>
        request<SbRestaurant>("/sb/restaurants", { method: "POST", body: JSON.stringify(data) }),
      update: (id: string, data: Record<string, unknown>) =>
        request<SbRestaurant>(`/sb/restaurants/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      delete: (id: string) => request<void>(`/sb/restaurants/${id}`, { method: "DELETE" }),
    },
    places: {
      list: (params?: Record<string, string | number>) => {
        const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
        return request<SbPlace[]>(`/sb/places${qs}`);
      },
      get: (id: string) => request<SbPlace>(`/sb/places/${id}`),
      create: (data: Record<string, unknown>) =>
        request<SbPlace>("/sb/places", { method: "POST", body: JSON.stringify(data) }),
      update: (id: string, data: Record<string, unknown>) =>
        request<SbPlace>(`/sb/places/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      delete: (id: string) => request<void>(`/sb/places/${id}`, { method: "DELETE" }),
    },
    taxis: {
      list: (params?: Record<string, string>) => {
        const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
        return request<SbTaxi[]>(`/sb/taxis${qs}`);
      },
      get: (id: string) => request<SbTaxi>(`/sb/taxis/${id}`),
      create: (data: Record<string, unknown>) =>
        request<SbTaxi>("/sb/taxis", { method: "POST", body: JSON.stringify(data) }),
    },
    reviews: {
      list: (placeId: string, placeType: string) =>
        request<SbReview[]>(`/sb/reviews?place_id=${placeId}&place_type=${placeType}`),
      create: (data: Record<string, unknown>) =>
        request<SbReview>("/sb/reviews", { method: "POST", body: JSON.stringify(data) }),
      delete: (id: string) => request<void>(`/sb/reviews/${id}`, { method: "DELETE" }),
    },
    bookings: {
      list: () => request<SbBooking[]>("/sb/bookings"),
      create: (data: Record<string, unknown>) =>
        request<SbBooking>("/sb/bookings", { method: "POST", body: JSON.stringify(data) }),
      cancel: (id: string) =>
        request<SbBooking>(`/sb/bookings/${id}`, { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) }),
    },
    admin: {
      stats: () =>
        request<{ totalPlaces: number; totalHotels: number; totalRestaurants: number; totalTaxis: number; totalReviews: number; totalBookings: number }>(
          "/sb/admin/stats"
        ),
      pending: () =>
        request<{ hotels: SbHotel[]; restaurants: SbRestaurant[]; places: SbPlace[] }>("/sb/admin/pending"),
      status: () => request<Record<string, boolean>>("/sb/status"),
    },
    partnerImages: {
      list: () => request<SbPartnerImage[]>("/sb/partner-images"),
      delete: (id: string) => request<void>(`/sb/partner-images/${id}`, { method: "DELETE" }),
      setLogo: (id: string) => request<SbPartnerImage>(`/sb/partner-images/${id}/logo`, { method: "PATCH" }),
      upload: (file: File, caption?: string, isLogo = false) => {
        const formData = new FormData();
        formData.append("file", file);
        if (caption) formData.append("caption", caption);
        if (isLogo) formData.append("is_logo", "true");
        const token = localStorage.getItem("dztour_token");
        return fetch(`/api/sb/partner-images`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }).then(async (r) => {
          if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || r.statusText); }
          return r.json() as Promise<SbPartnerImage>;
        });
      },
    },
    upload: (file: File, folder = "general") => upload("/sb/upload", file, folder),
  },
};
