"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/site";

let client: SupabaseClient | null = null;

/** Klien Supabase di browser, dibuat sekali saat pertama dipakai. */
export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "appngaji-auth" },
    });
  }
  return client;
}
