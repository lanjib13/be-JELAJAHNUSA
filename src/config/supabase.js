import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";
import { AppError } from "../utils/errors.js";

const hasSupabaseConfig = Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);

export const supabaseAdmin = hasSupabaseConfig
  ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    throw new AppError(
      503,
      "STORAGE_NOT_CONFIGURED",
      "Supabase Storage belum dikonfigurasi (periksa SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env)."
    );
  }
  return supabaseAdmin;
}
