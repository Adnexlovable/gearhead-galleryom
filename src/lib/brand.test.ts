import { describe, expect, it } from "vitest";
import { shopEntity } from "./brand";
import { homeShareHead } from "./home-sharing";

describe("official shop identity", () => {
  it("identifies the owner-provided operator, founder and ADNEX domains", () => {
    expect(shopEntity.name).toBe("Gearhead RC Hub");
    expect(shopEntity.founder.name).toBe("Adnan Thottathil");
    expect(shopEntity.parentOrganization.legalName).toBe("Adnan Trading Services LLC");
    expect(shopEntity.parentOrganization.url).toBe("https://adnex.world");
    expect(shopEntity.sameAs).toEqual([
      "https://www.gearheadrc.store",
      "https://adnex.world",
      "https://adnexsolution.com",
      "https://adnexsolution.online",
    ]);
    expect(shopEntity.address).toEqual({
      "@type": "PostalAddress",
      addressLocality: "Muscat",
      addressCountry: "OM",
    });
  });
  it("uses the official production PNG as its secure sharing fallback", () => {
    const head = homeShareHead({}, "/");
    expect(
      head.meta.find((tag) => "property" in tag && tag.property === "og:image:secure_url")?.content,
    ).toBe("https://www.gearheadrc.store/og-preview.png");
    expect(head.links[0]?.href).toBe("https://www.gearheadrc.store");
  });
});
