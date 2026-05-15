import { Router, type IRouter } from "express";
import { getSupabase, getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

/* ── TOURIST PLACES ─────────────────────────────────────── */

router.get("/sb/places", async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { city, category, q } = req.query;
  let query = sb.from("tourist_places").select("*").order("created_at", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  if (category) query = query.eq("category", category as string);
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data);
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
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, description, image_url, latitude, longitude, category } = req.body;
  if (!name || !city) { res.status(400).json({ error: "name and city are required" }); return; }
  const { data, error } = await sb.from("tourist_places").insert({ name, city, description, image_url, latitude, longitude, category }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/places/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, description, image_url, latitude, longitude, category } = req.body;
  const { data, error } = await sb.from("tourist_places").update({ name, city, description, image_url, latitude, longitude, category }).eq("id", req.params.id).select().single();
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
  const { city, q } = req.query;
  let query = sb.from("hotels").select("*").order("stars", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  if (q) query = query.or(`hotel_name.ilike.%${q}%,description.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data);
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
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { hotel_name, city, description, price, stars, image_url, phone, address } = req.body;
  if (!hotel_name || !city) { res.status(400).json({ error: "hotel_name and city are required" }); return; }
  const { data, error } = await sb.from("hotels").insert({ hotel_name, city, description, price, stars, image_url, phone, address }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/hotels/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { hotel_name, city, description, price, stars, image_url, phone, address } = req.body;
  const { data, error } = await sb.from("hotels").update({ hotel_name, city, description, price, stars, image_url, phone, address }).eq("id", req.params.id).select().single();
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
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data);
});

router.post("/sb/restaurants", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, type, description, image_url, rating } = req.body;
  if (!name || !city) { res.status(400).json({ error: "name and city are required" }); return; }
  const { data, error } = await sb.from("restaurants").insert({ name, city, type, description, image_url, rating }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/restaurants/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { name, city, type, description, image_url, rating } = req.body;
  const { data, error } = await sb.from("restaurants").update({ name, city, type, description, image_url, rating }).eq("id", req.params.id).select().single();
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
  const { city } = req.query;
  let query = sb.from("taxis").select("*").order("created_at", { ascending: false });
  if (city) query = query.ilike("city", `%${city}%`);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data);
});

router.post("/sb/taxis", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { driver_name, phone, city, car_type } = req.body;
  if (!driver_name || !phone || !city) { res.status(400).json({ error: "driver_name, phone, city are required" }); return; }
  const { data, error } = await sb.from("taxis").insert({ driver_name, phone, city, car_type }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.put("/sb/taxis/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { driver_name, phone, city, car_type } = req.body;
  const { data, error } = await sb.from("taxis").update({ driver_name, phone, city, car_type }).eq("id", req.params.id).select().single();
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
  const { place_id } = req.query;
  let query = sb.from("place_reviews").select("*").order("created_at", { ascending: false });
  if (place_id) query = query.eq("place_id", place_id as string);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data);
});

router.post("/sb/reviews", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { place_id, rating, comment } = req.body;
  if (!place_id || !rating) { res.status(400).json({ error: "place_id and rating are required" }); return; }
  const { data, error } = await sb.from("place_reviews").insert({ user_id: req.auth!.userId, place_id, rating, comment }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

router.delete("/sb/reviews/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { error } = await sb.from("place_reviews").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

/* ── ADMIN STATS ─────────────────────────────────────────── */

router.get("/sb/admin/stats", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabase();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const [places, hotels, restaurants, taxis, reviews] = await Promise.all([
    sb.from("tourist_places").select("id", { count: "exact", head: true }),
    sb.from("hotels").select("id", { count: "exact", head: true }),
    sb.from("restaurants").select("id", { count: "exact", head: true }),
    sb.from("taxis").select("id", { count: "exact", head: true }),
    sb.from("place_reviews").select("id", { count: "exact", head: true }),
  ]);
  res.json({
    totalPlaces: places.count ?? 0,
    totalHotels: hotels.count ?? 0,
    totalRestaurants: restaurants.count ?? 0,
    totalTaxis: taxis.count ?? 0,
    totalReviews: reviews.count ?? 0,
  });
});

export default router;
