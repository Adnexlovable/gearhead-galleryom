import { createFileRoute } from "@tanstack/react-router";

// Nitro's Vercel output routes everything to its server function, which bypasses vercel.json rewrites,
// so photos stored under /__l5e/ on the Lovable host are proxied here instead.
const ASSET_ORIGIN = "https://gearhead-galleryom.lovable.app";
const FORWARDED_HEADERS = ["content-type", "content-length", "etag", "last-modified"];

export const Route = createFileRoute("/__l5e/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!path.startsWith("assets-v1/") || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const upstream = await fetch(`${ASSET_ORIGIN}/__l5e/${path}`);
        if (!upstream.ok || !upstream.body) {
          return new Response("Not found", { status: upstream.status === 404 ? 404 : 502 });
        }
        const headers = new Headers({ "Cache-Control": "public, max-age=31536000, immutable" });
        for (const name of FORWARDED_HEADERS) {
          const value = upstream.headers.get(name);
          if (value) headers.set(name, value);
        }
        return new Response(upstream.body, { headers });
      },
    },
  },
});
