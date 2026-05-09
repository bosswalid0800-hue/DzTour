import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "dztour_token";

export const getBaseUrl = (): string => {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}/api`;
  return "http://localhost:80/api";
};

export const getToken = async (): Promise<string | null> => {
  return AsyncStorage.getItem(TOKEN_KEY);
};

export const setToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = async (): Promise<void> => {
  await AsyncStorage.removeItem(TOKEN_KEY);
};

export const apiFetch = async <T>(
  path: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = await getToken();
  const url = `${getBaseUrl()}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string>),
    },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
};

export const login = async (
  email: string,
  password: string
): Promise<{ token: string; user: ApiUser }> => {
  const data = await apiFetch<{ token: string; user: ApiUser }>(
    "/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) }
  );
  await setToken(data.token);
  return data;
};

export const register = async (
  email: string,
  password: string,
  name: string
): Promise<{ token: string; user: ApiUser }> => {
  const data = await apiFetch<{ token: string; user: ApiUser }>(
    "/auth/register",
    { method: "POST", body: JSON.stringify({ email, password, name }) }
  );
  await setToken(data.token);
  return data;
};

export const getMe = async (): Promise<ApiUser> => {
  return apiFetch<ApiUser>("/auth/me");
};

export const logoutApi = async (): Promise<void> => {
  await clearToken();
};

export const getListings = async (params?: {
  type?: string;
  city?: string;
  search?: string;
  limit?: number;
}): Promise<ApiListing[]> => {
  const query = new URLSearchParams();
  if (params?.type) query.set("type", params.type);
  if (params?.city) query.set("city", params.city);
  if (params?.search) query.set("search", params.search);
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return apiFetch<ApiListing[]>(`/listings${qs ? `?${qs}` : ""}`);
};

export const getFeaturedListings = async (): Promise<ApiListing[]> => {
  return apiFetch<ApiListing[]>("/listings/featured");
};

export const getListing = async (id: number): Promise<ApiListing> => {
  return apiFetch<ApiListing>(`/listings/${id}`);
};

export const getReviews = async (listingId: number): Promise<ApiReview[]> => {
  return apiFetch<ApiReview[]>(`/listings/${listingId}/reviews`);
};

export const addReview = async (
  listingId: number,
  rating: number,
  comment: string
): Promise<void> => {
  await apiFetch(`/listings/${listingId}/reviews`, {
    method: "POST",
    body: JSON.stringify({ rating, comment }),
  });
};

export const getFavorites = async (): Promise<ApiListing[]> => {
  return apiFetch<ApiListing[]>("/favorites");
};

export const addFavorite = async (listingId: number): Promise<void> => {
  await apiFetch(`/favorites/${listingId}`, { method: "POST" });
};

export const removeFavorite = async (listingId: number): Promise<void> => {
  await apiFetch(`/favorites/${listingId}`, { method: "DELETE" });
};

export const getBookings = async (): Promise<ApiBooking[]> => {
  return apiFetch<ApiBooking[]>("/bookings");
};

export const createBooking = async (
  listingId: number,
  checkIn: string,
  checkOut: string,
  guests: number
): Promise<ApiBooking> => {
  return apiFetch<ApiBooking>("/bookings", {
    method: "POST",
    body: JSON.stringify({ listingId, checkIn, checkOut, guests }),
  });
};

export const cancelBooking = async (id: number): Promise<void> => {
  await apiFetch(`/bookings/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "cancelled" }),
  });
};

const TYPE_FALLBACKS: Record<string, string> = {
  attraction:
    "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=600&q=80",
  hotel: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80",
  restaurant:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80",
  transport:
    "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&q=80",
  guide: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=600&q=80",
  activity:
    "https://images.unsplash.com/photo-1551632811-561732d1e306?w=600&q=80",
  shop: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=600&q=80",
};

export const getListingImage = (listing: ApiListing): string => {
  if (
    listing.imageUrl &&
    (listing.imageUrl.startsWith("http://") ||
      listing.imageUrl.startsWith("https://"))
  ) {
    return listing.imageUrl;
  }
  return TYPE_FALLBACKS[listing.type] || TYPE_FALLBACKS.attraction;
};

export interface ApiUser {
  id: number;
  email: string;
  name: string;
  role: "admin" | "partner" | "user";
}

export interface ApiListing {
  id: number;
  name: string;
  nameAr: string | null;
  description: string;
  descriptionAr: string | null;
  type: string;
  city: string;
  address: string;
  lat: number | null;
  lng: number | null;
  imageUrl: string | null;
  rating: number | null;
  reviewCount: number | null;
  priceRange: string | null;
  price: number | null;
  amenities: string[] | null;
  isApproved: boolean;
  isFeatured: boolean;
}

export interface ApiReview {
  id: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ApiBooking {
  id: number;
  listingId: number;
  listingName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}
