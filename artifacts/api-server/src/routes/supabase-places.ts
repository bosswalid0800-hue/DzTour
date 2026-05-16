import { Router, type IRouter } from "express";
import { getSupabase, getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

/* ── TOURIST PLACES ─────────────────────────────────────── */

router.get("/sb/places", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { city, category, q, status } = req.query;
  let query = sb.from("tourist_places").select("*").order("created_at", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  if (category) query = query.eq("category", category as string);
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  if (status) query = query.eq("status", status as string);
  else query = query.eq("status", "active");
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.get("/sb/places/:id", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb.from("tourist_places").select("*").eq("id", req.params.id).single();
  if (error || !data) { res.status(404).json({ error: "Not found" }); return; }
  res.json(data);
});

router.post("/sb/places", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const role = req.auth!.role;
  if (role !== "admin" && role !== "partner") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, description, image_url, latitude, longitude, category } = req.body;
  if (!name || !city) { res.status(400).json({ error: "name and city are required" }); return; }
  const status = role === "admin" ? "active" : "pending";
  const { data, error } = await sb.from("tourist_places").insert({ name, city, description, image_url, latitude, longitude, category, status, submitted_by: req.auth!.userId }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/places/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, description, image_url, latitude, longitude, category, status } = req.body;
  const { data, error } = await sb.from("tourist_places").update({ name, city, description, image_url, latitude, longitude, category, status }).eq("id", req.params.id).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

router.delete("/sb/places/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { error } = await sb.from("tourist_places").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

/* ── HOTELS ─────────────────────────────────────────────── */

router.get("/sb/hotels", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { city, q, min_stars, max_price } = req.query;
  let query = sb.from("hotels").select("*").order("stars", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  if (q) query = query.or(`hotel_name.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%`);
  if (min_stars) query = query.gte("stars", Number(min_stars));
  if (max_price) query = query.lte("price", Number(max_price));
  query = query.eq("status", "active");
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.get("/sb/hotels/:id", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb.from("hotels").select("*").eq("id", req.params.id).single();
  if (error || !data) { res.status(404).json({ error: "Not found" }); return; }
  res.json(data);
});

router.post("/sb/hotels", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const role = req.auth!.role;
  if (role !== "admin" && role !== "partner") { res.status(403).json({ error: "Forbidden" }); return; }
  const { hotel_name, city, description, price, stars, image_url, phone, address, whatsapp } = req.body;
  if (!hotel_name || !city) { res.status(400).json({ error: "hotel_name and city are required" }); return; }
  const status = role === "admin" ? "active" : "pending";
  const { data, error } = await sb.from("hotels").insert({ hotel_name, city, description, price: Number(price) || null, stars: Number(stars) || null, image_url, phone, address, whatsapp, status, submitted_by: req.auth!.userId }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/hotels/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { hotel_name, city, description, price, stars, image_url, phone, address, status } = req.body;
  const { data, error } = await sb.from("hotels").update({ hotel_name, city, description, price, stars, image_url, phone, address, status }).eq("id", req.params.id).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

router.delete("/sb/hotels/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { error } = await sb.from("hotels").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

/* ── RESTAURANTS ─────────────────────────────────────────── */

router.get("/sb/restaurants", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { city, type, q } = req.query;
  let query = sb.from("restaurants").select("*").order("rating", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  if (type) query = query.eq("type", type as string);
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%`);
  query = query.eq("status", "active");
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.get("/sb/restaurants/:id", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb.from("restaurants").select("*").eq("id", req.params.id).single();
  if (error || !data) { res.status(404).json({ error: "Not found" }); return; }
  res.json(data);
});

router.post("/sb/restaurants", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const role = req.auth!.role;
  if (role !== "admin" && role !== "partner") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, type, description, image_url, rating, phone, address, whatsapp } = req.body;
  if (!name || !city) { res.status(400).json({ error: "name and city are required" }); return; }
  const status = role === "admin" ? "active" : "pending";
  const { data, error } = await sb.from("restaurants").insert({ name, city, type, description, image_url, rating: Number(rating) || null, phone, address, whatsapp, status, submitted_by: req.auth!.userId }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/restaurants/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, type, description, image_url, rating, phone, address, status } = req.body;
  const { data, error } = await sb.from("restaurants").update({ name, city, type, description, image_url, rating, phone, address, status }).eq("id", req.params.id).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

router.delete("/sb/restaurants/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { error } = await sb.from("restaurants").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

/* ── TAXIS ───────────────────────────────────────────────── */

router.get("/sb/taxis", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { city, q } = req.query;
  let query = sb.from("taxis").select("*").order("created_at", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  if (q) query = query.or(`driver_name.ilike.%${q}%,city.ilike.%${q}%,car_type.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.get("/sb/taxis/:id", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb.from("taxis").select("*").eq("id", req.params.id).single();
  if (error || !data) { res.status(404).json({ error: "Not found" }); return; }
  res.json(data);
});

router.post("/sb/taxis", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const role = req.auth!.role;
  if (role !== "admin" && role !== "partner") { res.status(403).json({ error: "Forbidden" }); return; }
  const { driver_name, phone, city, car_type } = req.body;
  if (!driver_name || !phone || !city) { res.status(400).json({ error: "driver_name, phone, city are required" }); return; }
  const { data, error } = await sb.from("taxis").insert({ driver_name, phone, city, car_type, is_available: true }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/taxis/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { driver_name, phone, city, car_type, is_available } = req.body;
  const { data, error } = await sb.from("taxis").update({ driver_name, phone, city, car_type, is_available }).eq("id", req.params.id).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

router.delete("/sb/taxis/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { error } = await sb.from("taxis").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

/* ── REVIEWS ─────────────────────────────────────────────── */

router.get("/sb/reviews", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { place_id, place_type } = req.query;
  let query = sb.from("reviews").select("*").order("created_at", { ascending: false });
  if (place_id) query = query.eq("place_id", place_id as string);
  if (place_type) query = query.eq("place_type", place_type as string);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.post("/sb/reviews", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { place_id, place_type, rating, comment, reviewer_name } = req.body;
  if (!place_id || !rating) { res.status(400).json({ error: "place_id and rating are required" }); return; }
  if (Number(rating) < 1 || Number(rating) > 5) { res.status(400).json({ error: "rating must be 1-5" }); return; }
  const { data, error } = await sb.from("reviews").insert({
    user_id: req.auth!.userId,
    place_id: String(place_id),
    place_type: place_type || "place",
    rating: Number(rating),
    comment,
    reviewer_name: reviewer_name || "Anonymous",
  }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.delete("/sb/reviews/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { error } = await sb.from("reviews").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

/* ── BOOKINGS (Supabase) ──────────────────────────────────── */

router.get("/sb/bookings", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { user_id } = req.query;
  let query = sb.from("bookings").select("*").order("created_at", { ascending: false });
  if (req.auth!.role !== "admin") {
    query = query.eq("user_id", req.auth!.userId);
  } else if (user_id) {
    query = query.eq("user_id", user_id as string);
  }
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.post("/sb/bookings", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { place_id, place_type, place_name, check_in, check_out, guests, total_price, notes, guest_name, guest_phone } = req.body;
  if (!place_id || !place_type) { res.status(400).json({ error: "place_id and place_type are required" }); return; }
  const { data, error } = await sb.from("bookings").insert({
    user_id: req.auth!.userId,
    place_id: String(place_id),
    place_type,
    place_name,
    check_in: check_in || null,
    check_out: check_out || null,
    guests: Number(guests) || 1,
    total_price: total_price ? Number(total_price) : null,
    notes,
    guest_name,
    guest_phone,
    status: "pending",
  }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.patch("/sb/bookings/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { status } = req.body;
  if (!status) { res.status(400).json({ error: "status is required" }); return; }
  const { data, error } = await sb.from("bookings").update({ status }).eq("id", req.params.id).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

/* ── ADMIN STATS ─────────────────────────────────────────── */

router.get("/sb/admin/stats", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const [places, hotels, restaurants, taxis, reviews, bookings] = await Promise.all([
    sb.from("tourist_places").select("id", { count: "exact", head: true }),
    sb.from("hotels").select("id", { count: "exact", head: true }),
    sb.from("restaurants").select("id", { count: "exact", head: true }),
    sb.from("taxis").select("id", { count: "exact", head: true }),
    sb.from("reviews").select("id", { count: "exact", head: true }),
    sb.from("bookings").select("id", { count: "exact", head: true }),
  ]);
  res.json({
    totalPlaces: places.count ?? 0,
    totalHotels: hotels.count ?? 0,
    totalRestaurants: restaurants.count ?? 0,
    totalTaxis: taxis.count ?? 0,
    totalReviews: reviews.count ?? 0,
    totalBookings: bookings.count ?? 0,
  });
});

/* ── PENDING (Admin review queue) ────────────────────────── */

router.get("/sb/admin/pending", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const [hotels, restaurants, places] = await Promise.all([
    sb.from("hotels").select("*").eq("status", "pending"),
    sb.from("restaurants").select("*").eq("status", "pending"),
    sb.from("tourist_places").select("*").eq("status", "pending"),
  ]);
  res.json({
    hotels: hotels.data ?? [],
    restaurants: restaurants.data ?? [],
    places: places.data ?? [],
  });
});

export default router;
