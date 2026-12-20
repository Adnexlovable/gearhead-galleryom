import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("AI search files", () => {
  it("points llms.txt and llms-full.txt at the canonical store", () => {
    const brief = readFileSync("public/llms.txt", "utf8");
    const full = readFileSync("public/llms-full.txt", "utf8");
    for (const text of [brief, full]) {
      expect(text).toContain("https://www.gearheadrc.store");
      expect(text).toContain("Bausher, Muscat, Oman");
      expect(text).not.toContain("teespheres.store");
      expect(text).not.toContain("adnexsolutions.com");
    }
    expect(brief).toContain("https://www.gearheadrc.store/llms-full.txt");
    expect(full).toContain("/collection/crawlers");
    expect(full).toContain("/collection/parts");
  });
});
