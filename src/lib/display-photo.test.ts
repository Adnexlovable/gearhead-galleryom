import { describe, expect, it } from "vitest";
import { displayPhoto } from "./display-photo";

describe("displayPhoto", () => {
  it("asks storage for a resized rendition of an uploaded original", () => {
    expect(
      displayPhoto(
        "https://cdn.example/storage/v1/object/public/gearhead-product-images/products/site-showroom_track.png",
        960,
      ),
    ).toBe(
      "https://cdn.example/storage/v1/render/image/public/gearhead-product-images/products/site-showroom_track.png?width=960&quality=60&resize=contain",
    );
  });

  it("leaves local files and unrelated URLs alone", () => {
    expect(displayPhoto("/images/hero/cover-mobile.webp")).toBe("/images/hero/cover-mobile.webp");
    expect(displayPhoto("https://www.gearheadrc.store/og-preview.png")).toBe(
      "https://www.gearheadrc.store/og-preview.png",
    );
  });
});
