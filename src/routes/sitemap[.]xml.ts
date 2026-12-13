import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  sitemapLastmod,
  sitemapPathForLocation,
  sitemapStaticPaths,
  sitemapXML,
  type SitemapEntry,
} from "@/lib/sitemap";

async function shopPaths() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Sitemap catalogue connection is not configured");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  async function slugs(table: "shop_categories" | "products") {
    const found: { slug: string; lastmod?: string }[] = [];
    const size = 500;
    for (let offset = 0; ; offset += size) {
      const { data, error } = await db
        .from(table)
        .select("slug, updated_at")
        .eq("visible", true)
        .not("slug", "is", null)
        .order("slug")
        .range(offset, offset + size - 1);
      if (error) throw new Error("Sitemap catalogue could not be loaded");
      for (const row of data ?? []) {
        if (row.slug) found.push({ slug: row.slug, lastmod: sitemapLastmod(row.updated_at) });
      }
      if ((data?.length ?? 0) < size) return found;
    }
  }
  const [categories, products] = await Promise.all([slugs("shop_categories"), slugs("products")]);
  return {
    categories,
    products,
  };
}

// TODO: If empty, configure the public site origin before publishing.
const BASE_URL = "https://www.gearheadrc.store";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        if (!BASE_URL) {
          return new Response("Sitemap domain not configured", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        // Shop category and product pages from the live catalogue.
        let shop: Awaited<ReturnType<typeof shopPaths>>;
        try {
          shop = await shopPaths();
        } catch {
          return new Response("Sitemap catalogue temporarily unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
        for (const category of shop.categories) {
          const path = sitemapPathForLocation(
            router,
            router.buildLocation({ to: "/collection/$category", params: { category: category.slug } }),
            "/collection/$category",
          );
          if (path) entries.push({ path, lastmod: category.lastmod });
        }
        for (const product of shop.products) {
          const path = sitemapPathForLocation(
            router,
            router.buildLocation({ to: "/product/$productId", params: { productId: product.slug } }),
            "/product/$productId",
          );
          if (path) entries.push({ path, lastmod: product.lastmod });
        }
        if (entries.length === 0) {
          return new Response(
            'No pages are included in this sitemap. Check route decisions and ancestor exclusions. Setting "exclude-subtree" on the root excludes the entire site.',
            { status: 404, headers: { "Cache-Control": "no-store" } },
          );
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
