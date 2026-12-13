export const BRAND_SHARE_TITLE =
  "Gearhead RC Hub — RC Cars in Muscat, Oman | RC Hobby Shop";
export const BRAND_SHARE_DESCRIPTION =
  "RC hobby shop in Bausher, Muscat, Oman. RC cars, scale crawlers, parts and LiPo batteries at Gearhead RC Hub, operated by Adnan Trading Services L.L.C.";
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

export const ADNEX_ECOSYSTEM = [
  { name: "ADNEX Solution", detail: "Main Hub", url: "https://adnexsolution.com" },
  { name: "ADNEX Solution Online", detail: "Online Portal", url: "https://adnexsolution.online" },
  {
    name: "ADNEX AI Document Studio",
    detail: "Documents & AI",
    url: "https://adnexsolutions.business",
  },
  {
    name: "ADNEX World",
    detail: "Industrial & Machinery",
    url: "https://www.adnex.world",
  },
  {
    name: "ADNEX Grocery POS",
    detail: "Retail & POS",
    url: "https://adnex.shop",
    alternateUrl: "https://adnexpos.shop",
  },
  { name: "ADNEX Connect", detail: "Business Network", url: "https://adnexconnect.com" },
  {
    name: "ADNEX Jewellery Signage",
    detail: "Signage & Branding",
    url: "https://adnexjewelrysignage.live",
  },
  { name: "Gearhead RC Hub", detail: "RC Cars & Crawlers", url: "https://www.gearheadrc.store" },
  { name: "FashionMart World", detail: "Fashion & Retail", url: "https://fashionmart.world" },
] as const;

export const ADNEX_ECOSYSTEM_URLS = ADNEX_ECOSYSTEM.flatMap((entry) =>
  "alternateUrl" in entry ? [entry.url, entry.alternateUrl] : [entry.url],
);

export const organizationEntity = {
  "@type": "Organization",
  "@id": "https://adnexsolution.com/#organization",
  name: ADNEX_LEGAL.brandName,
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
  url: "https://www.gearheadrc.store/",
  image: BRAND_SHARE_IMAGE,
  telephone: ADNEX_LEGAL.officialContact,
  email: "adnant.t636@gmail.com",
  currenciesAccepted: "OMR",
  founder: { "@type": "Person", name: "Adnan Thottathil" },
  parentOrganization: {
    "@type": "Organization",
    "@id": organizationEntity["@id"],
    name: ADNEX_LEGAL.brandName,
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
  ],
  sameAs: [
    "https://www.gearheadrc.store",
    "https://www.instagram.com/gearhead_oman",
    "https://www.facebook.com/share/1JDk6GpKAo/",
    "https://adnex.world",
    "https://adnexsolution.com",
    "https://adnexsolution.online",
  ],
};

export const organizationGraph = {
  "@context": "https://schema.org",
  "@graph": [organizationEntity, shopEntity],
};
