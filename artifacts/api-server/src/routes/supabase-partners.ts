import { Router, type IRouter } from "express";
import { getSupabase, getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

/* ── GET /sb/partners/me — own profile ───────────────────── */
router.get("/sb/partners/me", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb.from("partners").select("*").eq("user_id", req.auth!.userId).single();
  if (error || !data) { res.status(404).json({ error: "No partner profile found" }); return; }
  res.json(data);
});

/* ── POST /sb/partners — create profile ──────────────────── */
router.post("/sb/partners", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { business_name, category, phone, whatsapp, email, city, address, description, logo } = req.body;
  if (!business_name) { res.status(400).json({ error: "business_name is required" }); return; }

  // Check if profile already exists
  const { data: existing } = await sb.from("partners").select("id").eq("user_id", req.auth!.userId).single();
  if (existing) {
    const { data, error } = await sb.from("partners")
      .update({ business_name, category: category || "Other", phone, whatsapp, email, city, address, description, logo, updated_at: new Date().toISOString() })
      .eq("user_id", req.auth!.userId).select().single();
    if (error) { res.status(500).json({ error: error.message }); return; }
    res.json(data);
    return;
  }

  const { data, error } = await sb.from("partners").insert({
    user_id: req.auth!.userId,
    business_name,
    category: category || "Other",
    phone, whatsapp, email, city, address, description, logo,
    status: "pending",
  }).select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(201).json(data);
});

/* ── PUT /sb/partners/me — update own profile ────────────── */
router.put("/sb/partners/me", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const {
    business_name, category, phone, whatsapp, email, city, address, description,
    logo, images, website, social_media, working_hours, price_range, maps_url,
  } = req.body;
  const { data, error } = await sb.from("partners")
    .update({
      business_name, category, phone, whatsapp, email, city, address, description,
      logo, images, website, social_media, working_hours, price_range, maps_url,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", req.auth!.userId).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

/* ── GET /sb/partners/stats — own stats ──────────────────── */
router.get("/sb/partners/stats", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const uid = req.auth!.userId;
  const [hotels, restaurants, places, taxis, bookings] = await Promise.all([
    sb.from("hotels").select("id, status", { count: "exact" }).eq("submitted_by", uid),
    sb.from("restaurants").select("id, status", { count: "exact" }).eq("submitted_by", uid),
    sb.from("tourist_places").select("id, status", { count: "exact" }).eq("submitted_by", uid),
    sb.from("taxis").select("id, status", { count: "exact" }).eq("submitted_by", uid),
    sb.from("bookings").select("total_price, status").in(
      "place_id",
      (await Promise.all([
        sb.from("hotels").select("id").eq("submitted_by", uid),
        sb.from("restaurants").select("id").eq("submitted_by", uid),
        sb.from("tourist_places").select("id").eq("submitted_by", uid),
      ])).flatMap((r) => (r.data ?? []).map((x: any) => x.id))
    ),
  ]);
  const totalServices = (hotels.count ?? 0) + (restaurants.count ?? 0) + (places.count ?? 0) + (taxis.count ?? 0);
  const bkData = bookings.data ?? [];
  const confirmedBookings = bkData.filter((b: any) => b.status === "confirmed" || b.status === "completed");
  const earnings = confirmedBookings.reduce((sum: number, b: any) => sum + (b.total_price ?? 0), 0);
  res.json({
    totalServices,
    totalHotels: hotels.count ?? 0,
    totalRestaurants: restaurants.count ?? 0,
    totalPlaces: places.count ?? 0,
    totalTaxis: taxis.count ?? 0,
    totalBookings: bkData.length,
    pendingBookings: bkData.filter((b: any) => b.status === "pending").length,
    confirmedBookings: confirmedBookings.length,
    earnings,
  });
});

/* ── GET /sb/partners/services — own services ────────────── */
router.get("/sb/partners/services", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const uid = req.auth!.userId;
  const [hotels, restaurants, places, taxis] = await Promise.all([
    sb.from("hotels").select("*").eq("submitted_by", uid).order("created_at", { ascending: false }),
    sb.from("restaurants").select("*").eq("submitted_by", uid).order("created_at", { ascending: false }),
    sb.from("tourist_places").select("*").eq("submitted_by", uid).order("created_at", { ascending: false }),
    sb.from("taxis").select("*").eq("submitted_by", uid).order("created_at", { ascending: false }),
  ]);
  res.json({
    hotels: hotels.data ?? [],
    restaurants: restaurants.data ?? [],
    places: places.data ?? [],
    taxis: taxis.data ?? [],
  });
});

/* ── GET /sb/partners/bookings — bookings for own services ── */
router.get("/sb/partners/bookings", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const uid = req.auth!.userId;
  const [hotels, restaurants, places] = await Promise.all([
    sb.from("hotels").select("id").eq("submitted_by", uid),
    sb.from("restaurants").select("id").eq("submitted_by", uid),
    sb.from("tourist_places").select("id").eq("submitted_by", uid),
  ]);
  const ids = [
    ...(hotels.data ?? []).map((x: any) => x.id),
    ...(restaurants.data ?? []).map((x: any) => x.id),
    ...(places.data ?? []).map((x: any) => x.id),
  ];
  if (!ids.length) { res.json([]); return; }
  const { data, error } = await sb.from("bookings").select("*").in("place_id", ids).order("created_at", { ascending: false });
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

/* ── GET /sb/partners — list all (admin) ─────────────────── */
router.get("/sb/partners", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { status } = req.query;
  let query = sb.from("partners").select("*").order("created_at", { ascending: false });
  if (status) query = query.eq("status", status as string);
  const { data, error } = await query;
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

/* ── PATCH /sb/partners/:id/status — admin approve/reject ── */
router.patch("/sb/partners/:id/status", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { status, rejection_reason } = req.body;
  if (!["pending", "approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" }); return;
  }
  const { data, error } = await sb.from("partners")
    .update({ status, rejection_reason: rejection_reason || null, updated_at: new Date().toISOString() })
    .eq("id", req.params.id).select().single();
  if (error || !data) { res.status(404).json({ error: error?.message ?? "Not found" }); return; }
  res.json(data);
});

export default router;
