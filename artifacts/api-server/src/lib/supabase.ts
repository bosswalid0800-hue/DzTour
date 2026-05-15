import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { logger } from "./logger.js";

let _client: SupabaseClient | null = null;
let _initialised = false;

export function getSupabase(): SupabaseClient | null {
  if (_initialised) return _client;
  _initialised = true;

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_KEY?.trim();

  if (!url || !key) {
    logger.warn("SUPABASE_URL or SUPABASE_KEY not set — Supabase features disabled");
    return null;
  }

  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    logger.warn({ url }, "SUPABASE_URL does not look like a valid HTTP URL — Supabase features disabled");
    return null;
  }

  try {
    _client = createClient(url, key);
    logger.info("Supabase client initialised");
  } catch (err) {
    logger.warn({ err }, "Failed to create Supabase client — Supabase features disabled");
  }

  return _client;
}
