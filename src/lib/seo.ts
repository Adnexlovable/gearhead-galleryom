import { ADNEX_LEGAL, BRAND_SHARE_IMAGE } from "./brand";
import { faqStructuredData } from "./faq";
import { CANONICAL_ORIGIN } from "./host-policy";
import { HERO_IMAGE } from "./media-paths";

export const SITE_ORIGIN = CANONICAL_ORIGIN;

export function absoluteUrl(value: string | undefined | null): string {
  if (!value) return BRAND_SHARE_IMAGE;
  try {
    const url = new URL(value, `${SITE_ORIGIN}/`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return BRAND_SHARE_IMAGE;
    if (url.protocol === "http:") url.protocol = "https:";
    return url.href;
  } catch {
    return BRAND_SHARE_IMAGE;
  }
}

export function canonicalUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function heroPreloadLinks() {
  return [
    {
      rel: "preload" as const,
      as: "image" as const,
      href: HERO_IMAGE.mobileWebp,
      type: "image/webp",
      media: "(max-width: 1023px)",
      fetchPriority: "high" as const,
    },
    {
      rel: "preload" as const,
      as: "image" as const,
      href: HERO_IMAGE.desktopWebp,
      type: "image/webp",
      media: "(min-width: 1024px)",
    },
  ];
}

type MetaTag =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string };

export function publicPageHead(options: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: string;
  noindex?: boolean;
  /** When set, the canonical (and og:url) point here instead of `path`. */
  canonicalPath?: string;
  imageWidth?: string;
  imageHeight?: string;
}) {
  const canonical = canonicalUrl(options.canonicalPath ?? options.path);
  const image = absoluteUrl(options.image);
  const imageAlt = options.imageAlt ?? options.title;
  const meta: MetaTag[] = [
    { title: options.title },
    { name: "description", content: options.description },
    { name: "robots", content: options.noindex ? "noindex, follow" : "index, follow, max-image-preview:large" },
    { property: "og:title", content: options.title },
    { property: "og:description", content: options.description },
    { property: "og:type", content: options.type ?? "website" },
    { property: "og:url", content: canonical },
    { property: "og:image", content: image },
    { property: "og:image:alt", content: imageAlt },
    { property: "og:locale", content: "en_OM" },
    { property: "og:site_name", content: "Gearhead RC Hub" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: options.title },
    { name: "twitter:description", content: options.description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: imageAlt },
    { name: "geo.region", content: "OM-MA" },
    { name: "geo.placename", content: "Bausher, Muscat, Oman" },
    { name: "geo.position", content: "23.5505939;58.3986862" },
    { name: "ICBM", content: "23.5505939, 58.3986862" },
  ];
  if (options.imageWidth && options.imageHeight) {
    meta.push(
      { property: "og:image:width", content: options.imageWidth },
      { property: "og:image:height", content: options.imageHeight },
    );
  }
  return {
    meta,
    links: [{ rel: "canonical" as const, href: canonical }],
  };
}

export function jsonLdScript(data: unknown) {
  return { type: "application/ld+json" as const, children: JSON.stringify(data) };
}

export type CatalogOfferItem = {
  price: number | null;
};

export function aggregateOffer(items: CatalogOfferItem[]) {
  const prices = items
    .map((item) => item.price)
    .filter((price): price is number => price != null && price > 0);
  if (!prices.length) return undefined;
  return {
    "@type": "AggregateOffer" as const,
    priceCurrency: "OMR",
    lowPrice: Math.min(...prices).toFixed(3),
    highPrice: Math.max(...prices).toFixed(3),
    offerCount: prices.length,
    availability: "https://schema.org/InStock",
    seller: { "@id": `${SITE_ORIGIN}/#organization` },
  };
}

export function breadcrumbStructuredData(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function storePageHead(options: {
  title: string;
  description: string;
  products: CatalogOfferItem[];
  query?: string;
}) {
  const path = "/store";
  const head = publicPageHead({
    title: options.title,
    description: options.description,
    path,
    imageAlt: "Gearhead RC Hub RC collection in Muscat",
    noindex: Boolean(options.query),
    canonicalPath: path,
  });
  const offers = aggregateOffer(options.products);
  return {
    ...head,
    scripts: [
      jsonLdScript({
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbStructuredData([
            { name: "Gearhead RC Hub", path: "/" },
            { name: "RC collection", path },
          ]),
          {
            "@type": "CollectionPage",
            "@id": `${canonicalUrl(path)}#collection`,
            name: options.title,
            description: options.description,
            url: canonicalUrl(path),
            isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
            about: { "@id": `${SITE_ORIGIN}/#organization` },
            ...(offers ? { offers } : {}),
          },
          faqStructuredData(path),
        ],
      }),
    ],
  };
}

export function collectionPageHead(options: {
  name: string;
  description: string;
  slug: string;
  products: CatalogOfferItem[];
}) {
  const path = `/collection/${options.slug}`;
  const title = `${options.name} in Muscat | Gearhead RC Hub, Oman`;
  const description = `${options.description} Browse scales and models at Gearhead RC Hub, Bausher, Muscat. Order on WhatsApp.`;
  const head = publicPageHead({
    title,
    description,
    path,
    imageAlt: `${options.name} at Gearhead RC Hub, Muscat`,
  });
  const offers = aggregateOffer(options.products);
  return {
    ...head,
    scripts: [
      jsonLdScript({
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbStructuredData([
            { name: "Gearhead RC Hub", path: "/" },
            { name: "RC collection", path: "/store" },
            { name: options.name, path },
          ]),
          {
            "@type": "CollectionPage",
            "@id": `${canonicalUrl(path)}#collection`,
            name: title,
            description,
            url: canonicalUrl(path),
            isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
            about: { "@id": `${SITE_ORIGIN}/#organization` },
            ...(offers ? { offers } : {}),
          },
        ],
      }),
    ],
  };
}

export type ProductSeo = {
  name: string;
  description: string;
  scale: string;
  slug: string;
  images: string[];
  price: number | null;
  inStock: boolean;
  categoryName: string;
  categorySlug: string;
};

export function productPageHead(product: ProductSeo) {
  const path = `/product/${product.slug}`;
  const title = `${product.name} (${product.scale}) | Gearhead RC Hub, Muscat`;
  const description = `${product.description} RC hobby shop in Bausher, Muscat, Oman.`;
  const image = product.images[0];
  const head = publicPageHead({
    title,
    description,
    path,
    image,
    imageAlt: product.name,
    type: "product",
  });
  return {
    ...head,
    scripts: [jsonLdScript(productStructuredData(product))],
  };
}

export function productStructuredData(product: ProductSeo) {
  const url = canonicalUrl(`/product/${product.slug}`);
  const images = (product.images.length ? product.images : [BRAND_SHARE_IMAGE]).map((item) =>
    absoluteUrl(item),
  );
  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    description: product.description,
    sku: product.slug,
    image: images,
    category: product.categoryName,
    brand: { "@type": "Brand", name: "Gearhead RC Hub" },
    url,
  };
  if (product.price != null && product.price > 0) {
    productNode.offers = {
      "@type": "Offer",
      url,
      priceCurrency: "OMR",
      price: product.price.toFixed(3),
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      seller: { "@id": `${SITE_ORIGIN}/#organization` },
    };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Gearhead RC Hub",
            item: canonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: product.categoryName,
            item: canonicalUrl(`/collection/${product.categorySlug}`),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: url,
          },
        ],
      },
      productNode,
    ],
  };
}

export function infoPageHead(options: {
  title: string;
  description: string;
  path: string;
  imageAlt: string;
  crumb: string;
}) {
  const head = publicPageHead({
    title: options.title,
    description: options.description,
    path: options.path,
    imageAlt: options.imageAlt,
  });
  return {
    ...head,
    scripts: [
      jsonLdScript({
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbStructuredData([
            { name: "Gearhead RC Hub", path: "/" },
            { name: options.crumb, path: options.path },
          ]),
        ],
      }),
    ],
  };
}

export function notFoundHead() {
  return {
    meta: [
      { title: "Page not found | Gearhead RC Hub, Muscat" },
      {
        name: "description",
        content: "This page is not on the Gearhead RC Hub site in Muscat, Oman.",
      },
      { name: "robots", content: "noindex" },
    ],
    links: [] as { rel: "canonical"; href: string }[],
  };
}

export function localBusinessTelephone() {
  return ADNEX_LEGAL.officialContact;
}
