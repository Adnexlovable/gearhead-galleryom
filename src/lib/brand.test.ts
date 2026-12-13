import { describe, expect, it } from "vitest";
import {
  ADNEX_AUTHOR,
  ADNEX_ECOSYSTEM_URLS,
  ADNEX_LEGAL,
  organizationEntity,
  shopEntity,
} from "./brand";
import { homeShareHead } from "./home-sharing";

describe("official shop identity", () => {
  it("identifies the owner-provided operator, founder and parent brand", () => {
    expect(shopEntity.name).toBe("Gearhead RC Hub");
    expect(shopEntity.founder.name).toBe("Adnan Thottathil");
    expect(shopEntity.parentOrganization.legalName).toBe("Adnan Trading Services L.L.C.");
    expect(shopEntity.parentOrganization.name).toBe("ADNEX Solution");
    expect(shopEntity.parentOrganization.url).toBe("https://adnexsolution.com");
    expect(shopEntity.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "Budha sand dunes, near Al Maha Petrol Station",
      addressLocality: "Bausher",
      addressRegion: "Muscat",
      addressCountry: "OM",
    });
    expect(shopEntity["@type"]).toEqual(["Store", "LocalBusiness"]);
    expect(shopEntity.telephone).toBe("+968 9867 5132");
    expect(shopEntity.areaServed.map((area) => area.name)).toEqual(["Muscat", "Bausher", "Oman"]);
    expect(shopEntity.geo).toEqual({
      "@type": "GeoCoordinates",
      latitude: 23.5505939,
      longitude: 58.3986862,
    });
    expect("openingHours" in shopEntity).toBe(false);
  });

  it("publishes the exact legal registration and tax details", () => {
    expect(ADNEX_LEGAL.cr).toBe("1634293");
    expect(ADNEX_LEGAL.tin).toBe("2254719");
    expect(ADNEX_LEGAL.mociipLicense).toBe("L3953030");
    expect(ADNEX_LEGAL.importCode).toBe("28151");
    expect(organizationEntity.legalName).toBe("Adnan Trading Services L.L.C.");
    expect(organizationEntity.taxID).toBe("2254719");
  });

  it("lists every official ecosystem URL and excludes the forbidden domains", () => {
    expect(ADNEX_ECOSYSTEM_URLS).toEqual([
      "https://adnexsolution.com",
      "https://adnexsolution.online",
      "https://adnexsolutions.business",
      "https://www.adnex.world",
      "https://adnex.shop",
      "https://adnexpos.shop",
      "https://adnexconnect.com",
      "https://adnexjewelrysignage.live",
      "https://www.gearheadrc.store",
      "https://fashionmart.world",
    ]);
    expect(organizationEntity.sameAs).toEqual(ADNEX_ECOSYSTEM_URLS);
    expect(ADNEX_ECOSYSTEM_URLS).not.toContain("https://teespheres.store");
    expect(ADNEX_ECOSYSTEM_URLS).not.toContain("https://adnexsolutions.com");
  });

  it("uses the exact corporate author and copyright wording", () => {
    expect(ADNEX_AUTHOR).toBe("Adnan Trading Services L.L.C. (ADNEX Solution)");
    expect(ADNEX_LEGAL.copyright).toBe(
      "© 2026 ADNEX Solution — A Division of Adnan Trading Services L.L.C. (CR: 1634293 | Muscat, Oman). All Rights Reserved.",
    );
  });

  it("uses the official production PNG as its secure sharing fallback", () => {
    const head = homeShareHead({}, "/");
    expect(
      head.meta.find((tag) => "property" in tag && tag.property === "og:image:secure_url")?.content,
    ).toBe("https://www.gearheadrc.store/og-preview.png");
    expect(head.links[0]?.href).toBe("https://www.gearheadrc.store/");
  });
});
