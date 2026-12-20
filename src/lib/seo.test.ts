import { describe, expect, it } from "vitest";
import { shopEntity } from "./brand";
import { DEFAULT_SHOP_DETAILS } from "./shop-details";
import { apexRedirect, requestHostname, withHostRobots } from "./host-policy";
import { realtimeAccessToken } from "./realtime-auth";
import { faqStructuredData } from "./faq";
import {
  aggregateOffer,
  canonicalUrl,
  collectionPageHead,
  productPageHead,
  productStructuredData,
  publicPageHead,
  storePageHead,
} from "./seo";

describe("canonical host", () => {
  it("uses one self-referencing www URL", () => {
    expect(canonicalUrl("/")).toBe("https://www.gearheadrc.store/");
    expect(canonicalUrl("/product/kraton-8s-monster")).toBe(
      "https://www.gearheadrc.store/product/kraton-8s-monster",
    );
    const head = publicPageHead({
      title: "RC cars",
      description: "RC hobby shop in Muscat, Oman",
      path: "/store",
    });
    expect(head.links).toEqual([{ rel: "canonical", href: "https://www.gearheadrc.store/store" }]);
    expect(head.meta.filter((tag) => "property" in tag && tag.property === "og:url")).toHaveLength(
      1,
    );
  });

  it("points the duplicate shop home at the homepage and noindexes it", () => {
    const head = publicPageHead({
      title: "Shop",
      description: "RC hobby shop",
      path: "/app",
      noindex: true,
      canonicalPath: "/",
    });
    expect(head.links[0]?.href).toBe("https://www.gearheadrc.store/");
    expect(head.meta.find((tag) => "name" in tag && tag.name === "robots")).toMatchObject({
      content: "noindex, follow",
    });
  });

  it("redirects the apex host to www and noindexes other hosts", () => {
    const apex = new Request("https://gearheadrc.store/product/a?x=1", {
      headers: { "x-forwarded-host": "gearheadrc.store" },
    });
    expect(requestHostname(apex)).toBe("gearheadrc.store");
    const redirect = apexRedirect(apex);
    expect(redirect?.status).toBe(301);
    expect(redirect?.headers.get("Location")).toBe("https://www.gearheadrc.store/product/a?x=1");
    expect(apexRedirect(new Request("https://www.gearheadrc.store/"))).toBeNull();

    const preview = new Request("https://gearhead-galleryom.vercel.app/store", {
      headers: { host: "gearhead-galleryom.vercel.app" },
    });
    const tagged = withHostRobots(preview, new Response("ok"));
    expect(tagged.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    const live = withHostRobots(
      new Request("https://www.gearheadrc.store/", { headers: { host: "www.gearheadrc.store" } }),
      new Response("ok"),
    );
    expect(live.headers.get("X-Robots-Tag")).toBeNull();
    const admin = withHostRobots(
      new Request("https://www.gearheadrc.store/admin", {
        headers: { host: "www.gearheadrc.store" },
      }),
      new Response("ok"),
    );
    expect(admin.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    const app = withHostRobots(
      new Request("https://www.gearheadrc.store/app", {
        headers: { host: "www.gearheadrc.store" },
      }),
      new Response("ok"),
    );
    expect(app.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });
});

describe("product structured data", () => {
  const product = {
    name: "Kraton 8S",
    description: "Large monster truggy.",
    scale: "1:5",
    slug: "kraton-8s-monster",
    images: ["/images/kraton-8s-monster-1.jpg"],
    price: 199.5,
    inStock: true,
    categoryName: "Performance",
    categorySlug: "performance",
  };

  it("adds an offer only when a price exists", () => {
    const data = productStructuredData(product);
    const node = data["@graph"].find((item) => item["@type"] === "Product") as {
      offers?: { price: string; priceCurrency: string };
      image: string[];
    };
    expect(node.offers).toMatchObject({ price: "199.500", priceCurrency: "OMR" });
    expect(node.image[0]).toBe("https://www.gearheadrc.store/images/kraton-8s-monster-1.jpg");
    const crumbs = data["@graph"].find((item) => item["@type"] === "BreadcrumbList") as {
      itemListElement: { item: string }[];
    };
    expect(crumbs.itemListElement.map((item) => item.item)).toEqual([
      "https://www.gearheadrc.store/",
      "https://www.gearheadrc.store/collection/performance",
      "https://www.gearheadrc.store/product/kraton-8s-monster",
    ]);
    const head = productPageHead(product);
    expect(head.links).toHaveLength(1);
    expect(head.meta.find((tag) => "property" in tag && tag.property === "og:image")).toMatchObject(
      {
        content: "https://www.gearheadrc.store/images/kraton-8s-monster-1.jpg",
      },
    );
    expect(head.meta.find((tag) => "name" in tag && tag.name === "twitter:image")).toBeTruthy();
  });

  it("omits offers when the price is on request", () => {
    const data = productStructuredData({ ...product, price: null });
    const node = data["@graph"].find((item) => item["@type"] === "Product") as { offers?: unknown };
    expect(node.offers).toBeUndefined();
  });
});

describe("store and collection structured data", () => {
  it("adds AggregateOffer, breadcrumbs and FAQPage on the catalogue", () => {
    const head = storePageHead({
      title: "RC Cars, Crawlers & Parts in Muscat | Gearhead RC Hub",
      description: "RC hobby shop in Bausher, Muscat, Oman.",
      products: [{ price: 12.5 }, { price: 40 }, { price: null }],
    });
    const graph = JSON.parse(head.scripts[0]!.children)["@graph"] as Array<Record<string, unknown>>;
    expect(graph.map((node) => node["@type"])).toEqual([
      "BreadcrumbList",
      "CollectionPage",
      "FAQPage",
    ]);
    expect(graph[1]?.offers).toMatchObject({
      "@type": "AggregateOffer",
      priceCurrency: "OMR",
      lowPrice: "12.500",
      highPrice: "40.000",
      offerCount: 2,
    });
    expect(faqStructuredData("/store").mainEntity).toHaveLength(6);
    expect(aggregateOffer([{ price: null }])).toBeUndefined();
  });

  it("adds a collection breadcrumb trail and offer range", () => {
    const head = collectionPageHead({
      name: "Scale Crawlers",
      description: "Scale crawlers for trails and indoor track.",
      slug: "crawlers",
      products: [{ price: 25 }],
    });
    expect(head.links[0]?.href).toBe("https://www.gearheadrc.store/collection/crawlers");
    const graph = JSON.parse(head.scripts[0]!.children)["@graph"] as Array<{
      itemListElement?: { item: string }[];
    }>;
    expect(graph[0]?.itemListElement?.map((item) => item.item)).toEqual([
      "https://www.gearheadrc.store/",
      "https://www.gearheadrc.store/store",
      "https://www.gearheadrc.store/collection/crawlers",
    ]);
  });
});

describe("local shop record", () => {
  it("matches the public contact address and does not invent opening hours", () => {
    expect(DEFAULT_SHOP_DETAILS.address).toContain(shopEntity.address.streetAddress);
    expect(DEFAULT_SHOP_DETAILS.address).toContain("Bausher, Muscat, Oman");
    expect(shopEntity.email).toBe(DEFAULT_SHOP_DETAILS.email);
    expect(shopEntity.telephone).toBe(DEFAULT_SHOP_DETAILS.whatsapp);
    expect(shopEntity).not.toHaveProperty("openingHours");
  });
});

describe("realtime auth", () => {
  it("does not send a publishable key as a user JWT", () => {
    expect(realtimeAccessToken("sb_publishable_example")).toBeNull();
    expect(realtimeAccessToken(null)).toBeNull();
    expect(realtimeAccessToken("eyJhbGciOiJIUzI1NiJ9.e30.sig")).toBe(
      "eyJhbGciOiJIUzI1NiJ9.e30.sig",
    );
  });
});
