import { describe, expect, it } from "vitest";
import { sitemapLastmod, sitemapXML } from "./sitemap";

describe("production sitemap", () => {
  it("uses the production origin without invented modification dates", () => {
    const xml = sitemapXML("https://www.gearheadrc.store", [{ path: "/" }, { path: "/app" }]);
    expect(xml).toContain("<loc>https://www.gearheadrc.store/</loc>");
    expect(xml).toContain("<loc>https://www.gearheadrc.store/app</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
  it("preserves supplied page-specific modification dates", () => {
    expect(
      sitemapXML("https://www.gearheadrc.store", [{ path: "/app", lastmod: "2026-12-07" }]),
    ).toContain("<lastmod>2026-12-07</lastmod>");
  });
  it("keeps only a real calendar day from a catalogue timestamp", () => {
    expect(sitemapLastmod("2026-12-07T18:04:11.000Z")).toBe("2026-12-07");
    expect(sitemapLastmod("not-a-date")).toBeUndefined();
    expect(sitemapLastmod(null)).toBeUndefined();
  });
});
