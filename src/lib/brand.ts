export const BRAND_SHARE_TITLE =
  "Gearhead RC Hub — RC Cars, Parts & LiPo Batteries | A Brand of ADNEX World";
export const BRAND_SHARE_DESCRIPTION =
  "Official GCC RC Hobby Storefront by Adnan Trading Services LLC (Adnan Thottathil). A brand of adnex.world & adnexsolution.com, Muscat, Sultanate of Oman.";
export const BRAND_SHARE_IMAGE = "https://www.gearheadrc.store/og-preview.png";

export const shopEntity = {
  "@context": "https://schema.org",
  "@type": ["Store", "Organization"],
  "@id": "https://www.gearheadrc.store/#organization",
  name: "Gearhead RC Hub",
  url: "https://www.gearheadrc.store",
  founder: { "@type": "Person", name: "Adnan Thottathil" },
  parentOrganization: {
    "@type": "Organization",
    name: "Adnan Trading Services LLC",
    legalName: "Adnan Trading Services LLC",
    alternateName: ["ADNEX World", "ADNEX Solution"],
    url: "https://adnex.world",
  },
  address: { "@type": "PostalAddress", addressLocality: "Muscat", addressCountry: "OM" },
  sameAs: [
    "https://www.gearheadrc.store",
    "https://adnex.world",
    "https://adnexsolution.com",
    "https://adnexsolution.online",
  ],
};
