import { BRAND_LOGO, SHOP_MAPS_URL } from "@/lib/media-paths";
import { useShopDetails } from "@/lib/shop-details";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { DEFAULT_SHOP_DETAILS } from "@/lib/shop-details";
import { ADNEX_LEGAL } from "@/lib/brand";
import { CorporateDialog } from "./CorporateInfo";

const quickLinks = [
  { label: "The Vision", href: "/#foundation" },
  { label: "Showroom Experience", href: "/#experience-detail" },
  { label: "RC Inventory", href: "/#catalog" },
  { label: "RC Shopping App", href: "/app" },
  { label: "Indoor RC Track", href: "/indoor-track" },
  { label: "RC Service", href: "/service" },
];

const appLinks = [
  { label: "Shop Home", href: "/app" },
  { label: "Full RC Collection", href: "/store" },
  { label: "Performance RC", href: "/collection/performance" },
  { label: "Scale Crawlers", href: "/collection/crawlers" },
  { label: "Drift & Micro RC", href: "/collection/drift" },
  { label: "Spare Parts & Upgrades", href: "/collection/parts" },
  { label: "Buyer questions", href: "/store#faq" },
  { label: "Your Order", href: "/cart" },
];

export function Footer({ variant = "investor" }: { variant?: "investor" | "app" }) {
  const links = variant === "app" ? appLinks : quickLinks;
  const details = useShopDetails();
  const phoneHref = `tel:${details.phone.replace(/[^\d+]/g, "")}`;
  const whatsappHref = `https://wa.me/${details.whatsapp.replace(/[^\d]/g, "")}`;
  return (
    <footer className="gh-theme-footer relative overflow-hidden border-t border-[#f99532]/35 px-5 pb-7 pt-12 text-[#ede7dd] md:px-10 md:pb-9 md:pt-16">
      <div className="gh-footer-shell relative z-10 mx-auto grid max-w-7xl gap-9 md:grid-cols-[1.25fr_1fr_1fr] md:gap-12">
        <div className="gh-footer-brand">
          <a
            href={variant === "app" ? "/app" : "/"}
            aria-label="GearHead RC Hub home"
            className="inline-block"
          >
            <img
              src={BRAND_LOGO.footer}
              width={520}
              height={500}
              alt="Gearhead RC Hub — Jeep Wrangler, gear ring and mountain emblem"
              loading="lazy"
              decoding="async"
              className="gh-footer-logo h-auto w-[200px] object-contain sm:w-[230px]"
            />
          </a>
          <p className="mt-4 max-w-xs text-sm leading-7 text-[#ede7dd]">
            RC hobby shop in Bausher, Muscat, Oman. RC cars, scale crawlers, drift, bashers, parts,
            LiPo batteries and an indoor track.
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <h2 className="gh-footer-heading font-display text-sm font-extrabold uppercase tracking-[.12em] text-[#ffc47f]">
            Explore
          </h2>
          <ul className="mt-5 grid gap-3">
            {links.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="gh-footer-link inline-flex items-center gap-2 text-sm font-semibold text-[#ede7dd] transition-colors hover:text-[#ffc47f]"
                >
                  <span className="h-[5px] w-[5px] rotate-45 bg-[#f99532]" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="gh-footer-heading font-display text-sm font-extrabold uppercase tracking-[.12em] text-[#ffc47f]">
            Muscat, Oman
          </h2>
          <address className="mt-5 not-italic">
            <p className="text-sm font-bold text-[#ede7dd]">Gearhead RC Hub</p>
            <a
              href={SHOP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-start gap-2 text-sm text-[#ede7dd] hover:text-white"
            >
              <MapPin size={17} className="mt-1 shrink-0 text-[#f99532]" />
              {details.address}
            </a>
            <a
              href={phoneHref}
              className="mt-3 flex items-center gap-2 text-sm font-bold text-[#ede7dd] hover:text-white"
            >
              <Phone size={16} className="shrink-0 text-[#f99532]" /> {details.phone}
            </a>
          </address>
          <a
            href={`mailto:${details.email}`}
            className="mt-3 flex items-center gap-2 break-all text-sm font-medium text-[#ede7dd] hover:text-white"
          >
            <Mail size={16} className="shrink-0 text-[#f99532]" /> {details.email}
          </a>
          <div className="mt-4 flex gap-3">
            <a
              href={DEFAULT_SHOP_DETAILS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GearHead on Instagram"
              className="grid h-10 w-10 place-items-center rounded-full border border-[#f99532]/45 text-[#ffc47f] hover:text-white"
            >
              <Instagram size={18} />
            </a>
            <a
              href={DEFAULT_SHOP_DETAILS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GearHead on Facebook"
              className="grid h-10 w-10 place-items-center rounded-full border border-[#f99532]/45 text-[#ffc47f] hover:text-white"
            >
              <Facebook size={18} />
            </a>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 border-b border-[#f99532]/55 pb-1 text-sm font-bold text-[#ffc47f] hover:text-white"
          >
            WhatsApp {details.whatsapp} <ArrowUpRight size={17} />
          </a>
          <p className="mt-7 max-w-xs text-xs leading-6 text-[#a39b8f]">
            Gearhead RC Hub is operated by {ADNEX_LEGAL.legalName}. Interior imagery and development
            stages are design concepts.
          </p>
        </div>
      </div>

      <div className="adnex-footer-legal relative z-10 mx-auto mt-8 flex max-w-7xl flex-wrap gap-4" aria-label="Legal and support links">
        <CorporateDialog kind="privacy" />
        <CorporateDialog kind="terms" />
        <CorporateDialog kind="contact" />
      </div>
      <div className="relative z-10 mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-[#f99532]/25 pt-6 text-[11px] font-medium text-[#a39b8f]">
        <span>© 2026 Gearhead RC Hub · {ADNEX_LEGAL.legalName} · Muscat, Oman</span>
        <a
          href={variant === "app" ? "/" : "/app"}
          className="inline-flex items-center gap-2 rounded-full border border-[#f99532]/45 px-3 py-1.5 font-bold text-[#ffc47f] hover:text-white"
        >
          <ArrowLeftRight size={14} aria-hidden="true" />
          {variant === "app" ? "Switch to investor site" : "Switch to GearHead App"}
        </a>
      </div>
    </footer>
  );
}
