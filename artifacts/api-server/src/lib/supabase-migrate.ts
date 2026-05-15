import { createClient } from "@supabase/supabase-js";
import { logger } from "./logger.js";

function resolveEnv(key: string): string {
  const raw = process.env[key]?.trim() ?? "";
  return raw.includes("=") ? raw.split("=").slice(1).join("=") : raw;
}

export async function runSupabaseMigration(): Promise<void> {
  const url = resolveEnv("SUPABASE_URL");
  const svc = resolveEnv("SUPABASE_SERVICE_KEY");

  if (!url || !svc || !url.startsWith("http")) {
    logger.warn("Supabase migration skipped — SUPABASE_URL or SUPABASE_SERVICE_KEY not set");
    return;
  }

  const sb = createClient(url, svc, { auth: { persistSession: false } });

  const statements = [
    // USERS
    `CREATE TABLE IF NOT EXISTS users (
      id bigserial PRIMARY KEY,
      email text UNIQUE NOT NULL,
      full_name text,
      phone text,
      role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','partner','admin')),
      avatar_url text,
      created_at timestamptz DEFAULT now()
    )`,
    // TOURIST PLACES
    `CREATE TABLE IF NOT EXISTS tourist_places (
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
    )`,
    // HOTELS
    `CREATE TABLE IF NOT EXISTS hotels (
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
    )`,
    // RESTAURANTS
    `CREATE TABLE IF NOT EXISTS restaurants (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      city text NOT NULL,
      type text,
      description text,
      image_url text,
      rating numeric DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
      status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
      created_at timestamptz DEFAULT now()
    )`,
    // TAXIS
    `CREATE TABLE IF NOT EXISTS taxis (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      driver_name text NOT NULL,
      phone text NOT NULL,
      city text NOT NULL,
      car_type text,
      available boolean DEFAULT true,
      status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
      created_at timestamptz DEFAULT now()
    )`,
    // BOOKINGS
    `CREATE TABLE IF NOT EXISTS bookings (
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
    )`,
    // REVIEWS
    `CREATE TABLE IF NOT EXISTS reviews (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      place_id uuid NOT NULL,
      place_type text NOT NULL CHECK (place_type IN ('hotel','restaurant','place','taxi')),
      user_id bigint,
      user_name text,
      rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment text,
      created_at timestamptz DEFAULT now()
    )`,
  ];

  const policies = [
    `DO $$ BEGIN CREATE POLICY "sb_public_read_tourist_places" ON tourist_places FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_public_read_hotels" ON hotels FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_public_read_restaurants" ON restaurants FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_public_read_taxis" ON taxis FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_public_read_reviews" ON reviews FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_all_users" ON users USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_all_bookings" ON bookings USING (true) WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    `DO $$ BEGIN CREATE POLICY "sb_write_reviews" ON reviews FOR INSERT WITH CHECK (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  ];

  const rls = [
    "ALTER TABLE users ENABLE ROW LEVEL SECURITY",
    "ALTER TABLE tourist_places ENABLE ROW LEVEL SECURITY",
    "ALTER TABLE hotels ENABLE ROW LEVEL SECURITY",
    "ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY",
    "ALTER TABLE taxis ENABLE ROW LEVEL SECURITY",
    "ALTER TABLE bookings ENABLE ROW LEVEL SECURITY",
    "ALTER TABLE reviews ENABLE ROW LEVEL SECURITY",
  ];

  let created = 0;
  let failed = 0;

  for (const sql of [...statements, ...rls, ...policies]) {
    const { error } = await sb.rpc("exec_sql" as never, { sql } as never);
    if (error) {
      // Try raw query via pg-meta (service key bypass)
      const tableName = sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/)?.[1] ?? "unknown";
      logger.debug({ sql: sql.substring(0, 60), err: error.message }, "exec_sql rpc not available, will skip");
      failed++;
    } else {
      created++;
    }
  }

  if (failed > 0) {
    logger.warn({ failed, created }, "Some migration statements could not run via RPC — tables may need manual creation");
  } else {
    logger.info({ created }, "Supabase migration complete");
  }

  // Verify tables exist by probing them
  const tableNames = ["users", "tourist_places", "hotels", "restaurants", "taxis", "bookings", "reviews"];
  const results: Record<string, boolean> = {};
  for (const t of tableNames) {
    const { error } = await sb.from(t as never).select("id").limit(0);
    results[t] = !error;
  }
  const existing = Object.entries(results).filter(([, ok]) => ok).map(([t]) => t);
  const missing = Object.entries(results).filter(([, ok]) => !ok).map(([t]) => t);
  logger.info({ existing, missing }, "Supabase table status");
}
