import { useSiteMedia, siteMediaStyle } from "@/lib/site-media";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { AppNavbar } from "@/components/site/AppNavbar";
import { VisionHero } from "@/components/site/VisionHero";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/shop/ProductCard";
import { SectionHead } from "@/components/shop/SectionHead";
import { shopCatalogQuery } from "@/lib/shop-queries";
import { useHashScroll } from "@/hooks/useHashScroll";
import { storePageHead } from "@/lib/seo";
import { BuyerFaq } from "@/components/shop/BuyerFaq";

const STORE_TITLE = "RC Cars, Crawlers & Parts in Muscat | Gearhead RC Hub";
const STORE_DESCRIPTION =
  "RC hobby shop in Bausher, Muscat, Oman. Performance RC, crawlers, drift cars, bashers, diecast, construction models, LiPo batteries, spare parts and tools. Order on WhatsApp.";

export const Route = createFileRoute("/store")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search["q"] === "string" && search["q"].trim() ? search["q"] : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(shopCatalogQuery),
  head: ({ loaderData, match }) =>
    storePageHead({
      title: STORE_TITLE,
      description: STORE_DESCRIPTION,
      products: loaderData?.products ?? [],
      query: match.search?.q ?? "",
    }),
  component: StorePage,
});

function StorePage() {
  useHashScroll();
  const { data } = useSuspenseQuery(shopCatalogQuery);
  const q = Route.useSearch().q ?? "";
  const query = q.trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const matches = terms.length
    ? data.products.filter((product) => {
        const category = data.categories.find((item) => item.slug === product.category)?.name ?? "";
        const hay =
          `${product.name} ${product.type} ${product.scale} ${category} ${product.description}`.toLowerCase();
        return terms.every((term) => hay.includes(term));
      })
    : [];
  const siteMedia = useSiteMedia();
  return (
    <div className="gearhead-home ghx-shop" style={siteMediaStyle(siteMedia)}>
      <AppNavbar />
      <main>
        <VisionHero mode="app" />
        <div className="ghx-page">
          <div className="ghx-wrap">
            <SectionHead
              as="h1"
              kicker="GearHead RC Hub"
              title={
                <>
                  The RC <em>collection.</em>
                </>
              }
              text={
                terms.length
                  ? `${matches.length} match${matches.length === 1 ? "" : "es"} for “${q.trim()}” at Gearhead RC Hub in Bausher, Muscat, Oman.`
                  : `${data.products.length} RC items across ${data.categories.length} categories at our hobby shop in Bausher, Muscat, Oman. Tap a category to filter by scale and level.`
              }
            />
            {!terms.length && (
              <nav className="ghx-filters" aria-label="Jump to category">
                {data.categories.map((c) => (
                  <a key={c.slug} href={`#${c.slug}`} className="ghx-pill">
                    {c.name}
                  </a>
                ))}
              </nav>
            )}
          </div>
          {terms.length ? (
            <section className="ghx-wrap ghx-collection">
              {matches.length ? (
                <div className="ghx-grid">
                  {matches.map((p) => (
                    <ProductCard key={p.slug} product={p} />
                  ))}
                </div>
              ) : (
                <p className="ghx-muted">No products match that search. Try crawler, drift or 1:10.</p>
              )}
            </section>
          ) : (
            data.categories.map((c) => {
              const items = data.products.filter((p) => p.category === c.slug);
              return (
                <section key={c.slug} id={c.slug} className="ghx-wrap ghx-collection">
                  <div className="ghx-head-row">
                    <h2 className="ghx-collection-title">
                      <span aria-hidden="true" />
                      {c.name}
                      <small>{c.tagline}</small>
                    </h2>
                    <Link
                      to="/collection/$category"
                      params={{ category: c.slug }}
                      className="ghx-link"
                    >
                      Open {c.name} <ArrowRight size={15} />
                    </Link>
                  </div>
                  {items.length ? (
                    <div className="ghx-rail">
                      {items.map((p) => (
                        <div key={p.slug} className="ghx-rail-item">
                          <ProductCard product={p} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="ghx-muted">Coming soon.</p>
                  )}
                </section>
              );
            })
          )}
          <BuyerFaq />
        </div>
      </main>
      <Footer variant="app" />
    </div>
  );
}
