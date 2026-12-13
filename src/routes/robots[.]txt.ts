import { createFileRoute } from "@tanstack/react-router";

const BODY = "User-agent: *\nAllow: /\n\nSitemap: https://www.gearheadrc.store/sitemap.xml\n";

export const Route = createFileRoute("/robots.txt")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () =>
        new Response(BODY, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});
