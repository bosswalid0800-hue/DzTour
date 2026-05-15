import { Router, type IRouter } from "express";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();

// Probe on startup — log which tables exist
async function probeTablesOnStartup() {
  const sb = getSupabaseAdmin();
  if (!sb) return;
  const tables = ["users", "tourist_places", "hotels", "restaurants", "taxis", "bookings", "reviews"];
  const missing: string[] = [];
  for (const t of tables) {
    const { error } = await sb.from(t as never).select("id").limit(0);
    if (error) missing.push(t);
  }
  if (missing.length > 0) {
    logger.warn({ missing }, "Supabase tables missing");
  } else {
    logger.info("All Supabase tables exist ✓");
  }
}

probeTablesOnStartup().catch(() => {});

// GET /api/sb/status — check which tables exist
router.get("/sb/status", requireAuth, async (req: any, res: any): Promise<void> => {
  if (req.auth?.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }

  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase admin client not configured" }); return; }

  const tables = ["users", "tourist_places", "hotels", "restaurants", "taxis", "bookings", "reviews"];
  const status: Record<string, boolean> = {};
  for (const t of tables) {
    const { error } = await sb.from(t as never).select("id").limit(0);
    status[t] = !error;
  }
  res.json({ tables: status });
});

export default router;
