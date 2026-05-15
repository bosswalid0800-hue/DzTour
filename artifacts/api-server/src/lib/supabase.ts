import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { logger } from "./logger.js";

function resolveEnv(key: string): string {
  const raw = process.env[key]?.trim() ?? "";
  return raw.includes("=") ? raw.split("=").slice(1).join("=") : raw;
}

// ── anon client (for public read operations) ──────────────────────────────
let _client: SupabaseClient | null = null;
let _clientInit = false;

export function getSupabase(): SupabaseClient | null {
  if (_clientInit) return _client;
  _clientInit = true;

  const url = resolveEnv("SUPABASE_URL");
  const key = resolveEnv("SUPABASE_KEY");

  if (!url || !key || !url.startsWith("http")) {
    logger.warn("SUPABASE_URL or SUPABASE_KEY not set — Supabase features disabled");
    return null;
  }

  try {
    _client = createClient(url, key, { auth: { persistSession: false } });
    logger.info("Supabase anon client initialised");
  } catch (err) {
    logger.warn({ err }, "Failed to create Supabase anon client");
  }
  return _client;
}

// ── service-role client (for admin / DDL operations) ─────────────────────
let _admin: SupabaseClient | null = null;
let _adminInit = false;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (_adminInit) return _admin;
  _adminInit = true;

  const url = resolveEnv("SUPABASE_URL");
  const svc = resolveEnv("SUPABASE_SERVICE_KEY");

  if (!url || !svc || !url.startsWith("http")) {
    logger.warn("SUPABASE_SERVICE_KEY not set — Supabase admin client disabled");
    return null;
  }

  try {
    _admin = createClient(url, svc, { auth: { persistSession: false } });
    logger.info("Supabase admin client initialised");
  } catch (err) {
    logger.warn({ err }, "Failed to create Supabase admin client");
  }
  return _admin;
}
