import { describe, expect, it } from "vitest";
import {
  homeShareImage,
  HOME_SHARE_DEFAULT_IMAGE,
  homeShareHead,
  shopSharePhotos,
} from "./home-sharing";

describe("homepage sharing photo", () => {
  it("uses the saved gallery photo", () => {
    expect(homeShareImage({ og_image: "https://www.gearheadrc.store/gallery.png" })).toBe(
      "https://www.gearheadrc.store/gallery.png",
    );
  });
  it("keeps same-origin paths on the production domain", () => {
    expect(homeShareImage({ og_image: "/gallery.png" })).toBe(
      "https://www.gearheadrc.store/gallery.png",
    );
  });
  it("falls back when no photo is selected", () => {
    expect(homeShareImage({})).toBe(HOME_SHARE_DEFAULT_IMAGE);
  });
  it("rejects unsafe image schemes", () => {
    expect(homeShareImage({ og_image: "javascript:alert(1)" })).toBe(HOME_SHARE_DEFAULT_IMAGE);
  });
  it("uses the selected shop photo in both homepage social previews", () => {
    for (const path of ["/", "/app"] as const) {
      const head = homeShareHead({ og_image: "https://www.gearheadrc.store/shop.jpg" }, path);
      expect(
        head.meta.find((tag) => "property" in tag && tag.property === "og:image")?.content,
      ).toBe("https://www.gearheadrc.store/shop.jpg");
      expect(head.meta.find((tag) => "name" in tag && tag.name === "twitter:image")?.content).toBe(
        "https://www.gearheadrc.store/shop.jpg",
      );
      expect(head.links[0]?.href).toBe(
        path === "/" ? "https://www.gearheadrc.store" : `https://www.gearheadrc.store${path}`,
      );
    }
  });
  it("includes real shop photos and saved uploads but not concept images or video", () => {
    const photos = shopSharePhotos({
      gallery_photo_one: "/owner.jpg",
      bg1: "/background.jpg",
      showroom_design: "/concept.jpg",
      hero_video: "/video.mp4",
    });
    expect(photos.map((photo) => photo.url)).toContain("/images/shop-bridge-track.jpg");
    expect(photos.map((photo) => photo.url)).toContain("/owner.jpg");
    expect(photos.map((photo) => photo.url)).toContain("/background.jpg");
    expect(photos.map((photo) => photo.url)).not.toContain("/concept.jpg");
    expect(photos.map((photo) => photo.url)).not.toContain("/video.mp4");
  });
});
