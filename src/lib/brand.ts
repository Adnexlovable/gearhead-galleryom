export const BRAND_SHARE_TITLE =
  "Gearhead RC Hub — RC Cars in Muscat, Oman | RC Hobby Shop";
export const BRAND_SHARE_DESCRIPTION =
  "RC hobby shop in Bausher, Muscat, Oman. RC cars, scale crawlers, drift cars, bashers, parts and LiPo batteries at Gearhead RC Hub, operated by Adnan Trading Services L.L.C.";
export const BRAND_SHARE_IMAGE = "https://www.gearheadrc.store/og-preview.png";

export const ADNEX_LEGAL = {
  brandName: "ADNEX Solution",
  legalName: "Adnan Trading Services L.L.C.",
  cr: "1634293",
  tin: "2254719",
  mociipLicense: "L3953030",
  importCode: "28151",
  headquarters: "Ghala Industrial Area, Muscat, Sultanate of Oman",
  officialContact: "+968 9867 5132",
  businessDesk: "+968 7830 8991",
  emails: ["adnan@adnex.world", "contactadnex@gmail.com"],
  copyright:
    "© 2026 ADNEX Solution — A Division of Adnan Trading Services L.L.C. (CR: 1634293 | Muscat, Oman). All Rights Reserved.",
} as const;

export const ADNEX_AUTHOR = `${ADNEX_LEGAL.legalName} (${ADNEX_LEGAL.brandName})`;

/** Official ADNEX properties for JSON-LD sameAs only. Never render this list in the UI. */
export const ADNEX_ECOSYSTEM_URLS = [
  "https://www.gearheadrc.store",
  "https://gearheadrc.world",
  "https://www.adnex.world",
  "https://adnexsolutions.business",
  "https://adnexsolution.com",
  "https://adnexconnect.com",
  "https://adnex.shop",
  "https://adnexjewelrysignage.live",
  "https://fashionmart.world",
] as const;

export const SHOP_SOCIAL_URLS = [
  "https://www.instagram.com/gearhead_oman",
  "https://www.facebook.com/share/1JDk6GpKAo/",
] as const;

export const organizationEntity = {
  "@type": "Organization",
  "@id": "https://adnexsolution.com/#organization",
  name: "ADNEX",
  legalName: ADNEX_LEGAL.legalName,
  url: "https://adnexsolution.com",
  taxID: ADNEX_LEGAL.tin,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Ghala Industrial Area",
    addressLocality: "Muscat",
    addressCountry: "OM",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    telephone: ADNEX_LEGAL.officialContact,
    email: ADNEX_LEGAL.emails[0],
  },
  sameAs: [...ADNEX_ECOSYSTEM_URLS],
};

// Landmark pin: OpenStreetMap "Al Maha" fuel station on Bausher Street, Muscat
// (the station named in the public shop address). Hours stay out until the
// contact record has opening hours.
export const shopEntity = {
  "@type": ["Store", "LocalBusiness"],
  "@id": "https://www.gearheadrc.store/#organization",
  name: "Gearhead RC Hub",
  alternateName: ["GearHead RC Hub", "Gearhead RC", "GearHead RC"],
  url: "https://www.gearheadrc.store/",
  image: BRAND_SHARE_IMAGE,
  logo: "https://www.gearheadrc.store/favicon.png",
  description: BRAND_SHARE_DESCRIPTION,
  telephone: ADNEX_LEGAL.officialContact,
  email: "adnant.t636@gmail.com",
  currenciesAccepted: "OMR",
  priceRange: "OMR",
  founder: { "@type": "Person", name: "Adnan Thottathil" },
  parentOrganization: {
    "@type": "Organization",
    "@id": organizationEntity["@id"],
    name: "ADNEX",
    legalName: ADNEX_LEGAL.legalName,
    url: organizationEntity.url,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "Budha sand dunes, near Al Maha Petrol Station",
    addressLocality: "Bausher",
    addressRegion: "Muscat",
    addressCountry: "OM",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 23.5505939,
    longitude: 58.3986862,
  },
  hasMap: "https://maps.google.com/?q=Al+Maha+Petrol+Station+Bausher+Muscat",
  areaServed: [
    { "@type": "City", name: "Muscat" },
    { "@type": "AdministrativeArea", name: "Bausher" },
    { "@type": "Country", name: "Oman" },
    { "@type": "Place", name: "GCC" },
  ],
  knowsAbout: [
    "RC cars Oman",
    "RC hobby shop Muscat",
    "RC crawler Oman",
    "RC drift cars Muscat",
    "RC basher spare parts Oman",
    "Gearhead RC Hub Bausher Muscat",
  ],
  sameAs: [...SHOP_SOCIAL_URLS, ...ADNEX_ECOSYSTEM_URLS],
};

export const websiteEntity = {
  "@type": "WebSite",
  "@id": "https://www.gearheadrc.store/#website",
  url: "https://www.gearheadrc.store/",
  name: "Gearhead RC Hub",
  description: BRAND_SHARE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": shopEntity["@id"] },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://www.gearheadrc.store/store?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export const organizationGraph = {
  "@context": "https://schema.org",
  "@graph": [organizationEntity, shopEntity, websiteEntity],
};
