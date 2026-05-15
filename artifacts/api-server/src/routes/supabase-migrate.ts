import { Router, type IRouter } from "express";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id bigserial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  full_name text,
  phone text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','partner','admin')),
  avatar_url text,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS tourist_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  description text,
  image_url text,
  latitude numeric,
  longitude numeric,
  category text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS hotels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_name text NOT NULL,
  city text NOT NULL,
  description text,
  price numeric,
  stars integer CHECK (stars BETWEEN 1 AND 5),
  image_url text,
  phone text,
  address text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  type text,
  description text,
  image_url text,
  rating numeric DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS taxis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  car_type text,
  available boolean DEFAULT true,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS bookings (
  id bigserial PRIMARY KEY,
  user_id bigint,
  place_id uuid,
  place_type text NOT NULL CHECK (place_type IN ('hotel','restaurant','place','taxi')),
  place_name text NOT NULL,
  checkin_date date,
  checkout_date date,
  guests integer DEFAULT 1,
  total_price numeric,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled')),
  notes text,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id uuid NOT NULL,
  place_type text NOT NULL CHECK (place_type IN ('hotel','restaurant','place','taxi')),
  user_id bigint,
  user_name text,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tourist_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE taxis ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN CREATE POLICY "sb_pub_read_places" ON tourist_places FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_pub_read_hotels" ON hotels FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_pub_read_restaurants" ON restaurants FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_pub_read_taxis" ON taxis FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_pub_read_reviews" ON reviews FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_all_users" ON users USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_all_bookings" ON bookings USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_write_reviews" ON reviews FOR INSERT WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_write_tourist_places" ON tourist_places FOR ALL USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_write_hotels" ON hotels FOR ALL USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_write_restaurants" ON restaurants FOR ALL USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "sb_write_taxis" ON taxis FOR ALL USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
`;

async function autoMigrate() {
  const sb = getSupabaseAdmin();
  if (!sb) return;

  const rawUrl = (process.env.SUPABASE_URL?.trim() ?? "");
  const url = rawUrl.includes("=") ? rawUrl.split("=").slice(1).join("=") : rawUrl;
  const rawSvc = (process.env.SUPABASE_SERVICE_KEY?.trim() ?? "");
  const svc = rawSvc.includes("=") ? rawSvc.split("=").slice(1).join("=") : rawSvc;

  try {
    const res = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
      method: "POST",
      headers: {
        apikey: svc,
        Authorization: `Bearer ${svc}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql: MIGRATION_SQL }),
    });
    if (res.ok) {
      logger.info("Supabase auto-migration complete via exec_sql RPC");
      return;
    }
  } catch (_) {}

  // Probe tables and log what's missing
  const tables = ["users","tourist_places","hotels","restaurants","taxis","bookings","reviews"];
  const missing: string[] = [];
  for (const t of tables) {
    const { error } = await sb.from(t as never).select("id").limit(0);
    if (error) missing.push(t);
  }
  if (missing.length > 0) {
    logger.warn({ missing }, "Supabase tables missing — run POST /api/sb/migrate (admin) or create them in the Supabase SQL editor");
  } else {
    logger.info("All Supabase tables exist");
  }
}

// Run probe on startup
autoMigrate().catch(() => {});

// Admin endpoint — POST /api/sb/migrate
router.post("/sb/migrate", requireAuth, async (req: any, res: any): Promise<void> => {
  if (req.auth?.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }

  const rawUrl = (process.env.SUPABASE_URL?.trim() ?? "");
  const url = rawUrl.includes("=") ? rawUrl.split("=").slice(1).join("=") : rawUrl;
  const rawSvc = (process.env.SUPABASE_SERVICE_KEY?.trim() ?? "");
  const svc = rawSvc.includes("=") ? rawSvc.split("=").slice(1).join("=") : rawSvc;

  if (!url || !svc) {
    res.status(503).json({ error: "SUPABASE_URL or SUPABASE_SERVICE_KEY not configured" });
    return;
  }

  // Try exec_sql RPC first
  const rpcRes = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
    method: "POST",
    headers: {
      apikey: svc,
      Authorization: `Bearer ${svc}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql: MIGRATION_SQL }),
  });

  if (rpcRes.ok) {
    res.json({ ok: true, method: "exec_sql_rpc" });
    return;
  }

  // Fallback: return the SQL for manual execution
  res.status(200).json({
    ok: false,
    message: "exec_sql RPC not available. Please run the SQL below in your Supabase SQL Editor: https://supabase.com/dashboard/project/njxzndnevdumnvwxjfcr/sql/new",
    sql: MIGRATION_SQL,
  });
});

// GET /api/sb/status — check which tables exist
router.get("/sb/status", requireAuth, async (req: any, res: any): Promise<void> => {
  if (req.auth?.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }

  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase admin client not configured" }); return; }

  const tables = ["users","tourist_places","hotels","restaurants","taxis","bookings","reviews"];
  const status: Record<string, boolean> = {};
  for (const t of tables) {
    const { error } = await sb.from(t as never).select("id").limit(0);
    status[t] = !error;
  }
  res.json({ tables: status, sql: MIGRATION_SQL });
});

export default router;
