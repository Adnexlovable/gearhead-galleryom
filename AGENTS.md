<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Store public shop contact details in the Contact row of site_sections.contact_details; website, booking and roadmap share this source to avoid conflicting shop information.
- Derive shop-details roadmap readiness from the saved contact fields rather than manual status changes, so missing owner information remains visible.
- Derive sitemap URLs from required per-route staticData.sitemap decisions; exclude the authenticated subtree to keep private pages out of search discovery.
- Keep database schema migrations idempotent and validate admin access through public.user_roles only, so remixes preserve existing records without email-based privilege escalation.
- Keep Search Console property details in the admin-only single-row search_console_settings table, separate from public site_sections, so monitoring notes never reach anonymous visitors.
- Submit public bookings and enquiries through server functions in src/lib/inbox.functions.ts that save the row first, then email the owner at the saved contact email; a failed email never loses the request.
- Keep the shop catalogue in public.shop_categories + public.products, edited only through the admin Shop catalogue tab, and upload photos under products/ in the gearhead-product-images bucket; the storefront and sitemap read these tables so there is one source of truth.
- Keep the shop app theme scoped under the .ghx-shop wrapper in src/styles.css so investor pages keep their own look.
- Unit tests live next to their module as src/**/*.test.ts and run with vitest via vitest.config.ts, which stays separate from the app's Vite config.
- Keep owner-replaceable shop photos (cover + 4 backgrounds) in public.site_media slots, edited in the admin Shop photos tab; pages fall back to the built-in photos when a slot is empty so nothing breaks.
- Use a single root Realtime subscription to invalidate shop, product and homepage content queries after saved edits, so separate storefront sessions update without reloading.
- Account password maintenance runs only through an authenticated server function that checks the database admin role, so no public account-setup endpoint or password is shipped.
- Keep viewport-fitting poster overrides inside the min-width: 1024px media query; desktop fixes must not alter the established phone/tablet cover.
- Home sharing uses admin-selected photos prepared uncropped at 1200×630 or the bundled official PNG banner; anonymous server reads supply saved metadata only to the two homepage leaf heads, keeping other page previews and canonicals separate.
- Keep the shared organization JSON-LD in the root head and branding data in a browser-safe module so footer and social metadata consistently identify the same operator.
- Sharing-gallery originals use admin-edited gallery_photo_* site_media slots and a separate prepared og_image copy, so removing a gallery original cannot break a public preview.
- Canonical/og URLs use https://www.gearheadrc.store; Lovable photo paths stay relative (/__l5e/...) and vercel.json proxies them on Vercel, so pages never hard-code a lovable.app host. No catch-all index.html rewrite: the app is server-rendered and has no index.html.
