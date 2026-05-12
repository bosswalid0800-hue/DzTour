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

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: ApiUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (name: string, email: string, password: string, role = "user") =>
      request<{ token: string; user: ApiUser }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role }),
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
};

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
