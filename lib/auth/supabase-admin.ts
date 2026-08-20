import { createClient } from "@supabase/supabase-js";
import { getEnv, publicEnv } from "@/lib/env";

/**
 * Service-role Supabase client. Bypasses RLS entirely — never expose to the
 * client, only import from server-only code (storage uploads, admin tasks).
 */
export function createSupabaseAdminClient() {
  const env = getEnv();
  return createClient(publicEnv.supabaseUrl, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
