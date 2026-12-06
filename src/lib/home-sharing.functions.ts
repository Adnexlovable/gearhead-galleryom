import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Anonymous, read-only settings for crawler-visible homepage metadata. */
export const getHomeSharing = createServerFn({ method: "GET" }).handler(
  async (): Promise<Record<string, string>> => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return {};
    const db = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
            headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data, error } = await db
      .from("site_media")
      .select("slot,url")
      .in("slot", ["og_image", "og_title", "og_description"]);
    if (error) throw new Error("Homepage sharing settings could not be loaded.");
    return Object.fromEntries((data ?? []).map((row) => [row.slot, row.url]));
  },
);
