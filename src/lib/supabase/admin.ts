import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdminEnv, requireSupabaseAdminEnv } from "./env";

export function hasSupabaseAdminAccess() {
  return Boolean(getSupabaseAdminEnv());
}

export function createAdminClient() {
  const { url, serviceRoleKey } = requireSupabaseAdminEnv();

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
