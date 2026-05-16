import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, ne } from "drizzle-orm";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

function requireAdmin(req: any, res: any, next: any) {
  if (!req.auth || req.auth.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

/* ════════════════════════════════════════════════
   USER MANAGEMENT  (PostgreSQL via Drizzle)
════════════════════════════════════════════════ */

router.get("/admin/users", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  try {
    const users = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
      phone: usersTable.phone,
      createdAt: usersTable.createdAt,
    }).from(usersTable).orderBy(usersTable.createdAt);
    res.json(users);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/admin/users/:id/role", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { role } = req.body as { role: string };
  if (!["user", "partner", "admin"].includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }
  // Prevent self-demotion
  if (id === req.auth!.userId && role !== "admin") {
    res.status(400).json({ error: "Cannot change your own role" });
    return;
  }
  try {
    const [updated] = await db.update(usersTable).set({ role: role as "user" | "partner" | "admin" }).where(eq(usersTable.id, id)).returning();
    if (!updated) { res.status(404).json({ error: "User not found" }); return; }

    // Sync to Supabase profiles
    const sb = getSupabaseAdmin();
    if (sb) await sb.from("profiles").update({ role }).eq("id", id);

    res.json({ id: updated.id, name: updated.name, email: updated.email, role: updated.role });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.delete("/admin/users/:id", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (id === req.auth!.userId) {
    res.status(400).json({ error: "Cannot delete your own account" });
    return;
  }
  try {
    const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "User not found" }); return; }

    const sb = getSupabaseAdmin();
    if (sb) await sb.from("profiles").delete().eq("id", id);

    res.status(204).end();
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

/* ════════════════════════════════════════════════
   PARTNER MANAGEMENT  (Supabase)
════════════════════════════════════════════════ */

router.get("/admin/partners", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb.from("partners").select("*").order("created_at", { ascending: false });
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

router.patch("/admin/partners/:id/status", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { status, notes } = req.body as { status: string; notes?: string };
  if (!["pending", "active", "suspended", "rejected"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  const update: Record<string, any> = { status, updated_at: new Date().toISOString() };
  if (notes !== undefined) update.notes = notes;
  const { data, error } = await sb.from("partners").update(update).eq("id", req.params.id).select().single();
  if (error || !data) { res.status(500).json({ error: error?.message ?? "Update failed" }); return; }
  res.json(data);
});

router.put("/admin/partners/:id", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { id } = req.params;
  const body = { ...req.body, updated_at: new Date().toISOString() };
  delete body.id;
  const { data, error } = await sb.from("partners").update(body).eq("id", id).select().single();
  if (error || !data) { res.status(500).json({ error: error?.message ?? "Update failed" }); return; }
  res.json(data);
});

/* ════════════════════════════════════════════════
   MEDIA MANAGEMENT  (Supabase Storage)
════════════════════════════════════════════════ */

router.get("/admin/media", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const folder = (req.query.folder as string) || "";
  const { data, error } = await sb.storage.from("dztour-images").list(folder, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
  if (error) { res.status(500).json({ error: error.message }); return; }

  const files = (data ?? []).filter((f: any) => f.name !== ".emptyFolderPlaceholder").map((f: any) => ({
    name: f.name,
    path: folder ? `${folder}/${f.name}` : f.name,
    size: f.metadata?.size ?? 0,
    contentType: f.metadata?.mimetype ?? "application/octet-stream",
    createdAt: f.created_at,
    url: sb.storage.from("dztour-images").getPublicUrl(folder ? `${folder}/${f.name}` : f.name).data.publicUrl,
    isFolder: !f.metadata,
  }));
  res.json(files);
});

router.get("/admin/media/folders", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data } = await sb.storage.from("dztour-images").list("", { limit: 100 });
  const folders = (data ?? []).filter((f: any) => !f.metadata).map((f: any) => f.name);
  res.json(["", ...folders]);
});

router.delete("/admin/media", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { paths } = req.body as { paths: string[] };
  if (!paths?.length) { res.status(400).json({ error: "paths required" }); return; }
  const { error } = await sb.storage.from("dztour-images").remove(paths);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).end();
});

/* ════════════════════════════════════════════════
   CMS SETTINGS  (Supabase cms_settings table)
════════════════════════════════════════════════ */

const CMS_DEFAULTS: Record<string, any> = {
  hero_title_en: "Discover Algeria",
  hero_title_fr: "Découvrez l'Algérie",
  hero_title_ar: "اكتشف الجزائر",
  hero_subtitle_en: "From the Mediterranean coast to the Sahara desert",
  hero_subtitle_fr: "De la côte méditerranéenne au désert du Sahara",
  hero_subtitle_ar: "من الساحل المتوسطي إلى الصحراء الكبرى",
  hero_image_url: "",
  announcement_active: false,
  announcement_text_en: "",
  announcement_text_fr: "",
  announcement_text_ar: "",
  announcement_color: "amber",
  featured_listing_ids: [],
  sahara_cta_title: "Explore the Sahara",
  sahara_cta_subtitle: "The world's largest hot desert awaits",
  sahara_cta_image: "",
  contact_email: "contact@dztour.dz",
  contact_phone: "+213 555 123 456",
  footer_about_en: "Algeria's complete tourism platform connecting travelers with the best experiences.",
  social_facebook: "",
  social_instagram: "",
  social_twitter: "",
};

router.get("/cms/settings", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.json(CMS_DEFAULTS); return; }
  const { data, error } = await sb.from("cms_settings").select("key, value");
  if (error) {
    // Table might not exist yet — return defaults
    res.json(CMS_DEFAULTS);
    return;
  }
  const settings = { ...CMS_DEFAULTS };
  (data ?? []).forEach((row: any) => { settings[row.key] = row.value; });
  res.json(settings);
});

router.put("/cms/settings", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const settings = req.body as Record<string, any>;

  // Auto-create table if needed via exec_sql
  const createSql = `CREATE TABLE IF NOT EXISTS cms_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );`;
  try { await sb.rpc("exec_sql", { sql: createSql }); } catch {}

  const rows = Object.entries(settings).map(([key, value]) => ({
    key,
    value: typeof value === "string" ? value : JSON.stringify(value),
    updated_at: new Date().toISOString(),
  }));

  const { error } = await sb.from("cms_settings").upsert(rows, { onConflict: "key" });
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json({ ok: true, saved: rows.length });
});

/* ════════════════════════════════════════════════
   ANALYTICS  (aggregated from Supabase + PG)
════════════════════════════════════════════════ */

router.get("/admin/analytics", requireAuth, requireAdmin, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  const pgUsers = await db.select({ count: usersTable.id }).from(usersTable);

  if (!sb) {
    res.json({ totalUsers: pgUsers.length, totalPartners: 0, pendingPartners: 0, totalPlaces: 0, totalHotels: 0, totalRestaurants: 0, totalTaxis: 0, totalReviews: 0, totalBookings: 0, monthlyBookings: [] });
    return;
  }

  const [places, hotels, restaurants, taxis, reviews, bookings, partners] = await Promise.all([
    sb.from("tourist_places").select("id", { count: "exact", head: true }),
    sb.from("hotels").select("id", { count: "exact", head: true }),
    sb.from("restaurants").select("id", { count: "exact", head: true }),
    sb.from("taxis").select("id", { count: "exact", head: true }),
    sb.from("reviews").select("id", { count: "exact", head: true }),
    sb.from("bookings").select("id, status, total_price, created_at").order("created_at", { ascending: false }).limit(100),
    sb.from("partners").select("id, status"),
  ]);

  const recentBookings = bookings.data ?? [];
  // Build monthly chart data (last 6 months)
  const monthly: Record<string, number> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i);
    monthly[d.toLocaleString("en-US", { month: "short" })] = 0;
  }
  recentBookings.forEach((b: any) => {
    const m = new Date(b.created_at).toLocaleString("en-US", { month: "short" });
    if (monthly[m] !== undefined) monthly[m]++;
  });

  res.json({
    totalUsers: pgUsers.length,
    totalPartners: (partners.data ?? []).length,
    pendingPartners: (partners.data ?? []).filter((p: any) => p.status === "pending").length,
    totalPlaces: places.count ?? 0,
    totalHotels: hotels.count ?? 0,
    totalRestaurants: restaurants.count ?? 0,
    totalTaxis: taxis.count ?? 0,
    totalReviews: reviews.count ?? 0,
    totalBookings: bookings.count ?? 0,
    monthlyBookings: Object.entries(monthly).map(([month, count]) => ({ month, count })),
  });
});

export default router;
