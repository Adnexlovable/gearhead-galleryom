import { BRAND_SHARE_DESCRIPTION, BRAND_SHARE_IMAGE, BRAND_SHARE_TITLE } from "./brand";
import { canonicalUrl } from "./seo";

export const HOME_SHARE_DEFAULT_IMAGE = BRAND_SHARE_IMAGE;
export const HOME_SHARE_DEFAULT_TITLE = BRAND_SHARE_TITLE;
export const HOME_SHARE_DEFAULT_DESCRIPTION = BRAND_SHARE_DESCRIPTION;

export function shopSharePhotos(media: Record<string, string>) {
  const originals = [
    { id: "official-preview", label: "Official ADNEX sharing banner", url: "/og-preview.png" },
    { id: "shop-track", label: "Crawler bridge track", url: "/images/shop-bridge-track.jpg" },
    { id: "shop-counter", label: "Shop counter", url: "/images/shop-counter.jpg" },
    { id: "shop-service", label: "Service room", url: "/images/shop-service-room.jpg" },
    { id: "shop-shelves", label: "Display shelves", url: "/images/shop-shelves.jpg" },
    { id: "shop-floor", label: "Shop floor", url: "/images/shop-floor-wide.jpg" },
  ];
  const saved = Object.entries(media)
    .filter(
      ([slot, url]) =>
        Boolean(url) && (/^bg[1-4]$/.test(slot) || slot.startsWith("gallery_photo_")),
    )
    .map(([id, url]) => ({
      id,
      url,
      label: id.startsWith("bg") ? `Saved background ${id.slice(2)}` : "Uploaded shop photo",
    }));
  return [...originals, ...saved];
}

export function homeShareHead(media: Record<string, string>, path: "/" | "/app") {
  const title = withLocalTitle(media["og_title"]?.trim() || HOME_SHARE_DEFAULT_TITLE);
  const description = withLocalDescription(
    media["og_description"]?.trim() || HOME_SHARE_DEFAULT_DESCRIPTION,
  );
  const image = homeShareImage(media);
  // /app repeats the homepage. One canonical, on the www homepage, and noindex.
  const url = canonicalUrl("/");
  const meta = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:secure_url", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "Gearhead RC Hub, RC hobby shop in Bausher, Muscat" },
    { property: "og:locale", content: "en_OM" },
    { property: "og:site_name", content: "Gearhead RC Hub" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: "Gearhead RC Hub, RC hobby shop in Bausher, Muscat" },
  ];
  if (path === "/app") meta.push({ name: "robots", content: "noindex, follow" });
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  };
}

function withLocalTitle(title: string) {
  return /muscat/i.test(title) ? title : `${title} | Muscat, Oman`;
}

function withLocalDescription(description: string) {
  return /bausher/i.test(description)
    ? description
    : `${description} RC hobby shop in Bausher, Muscat, Oman.`;
}

export function homeShareImage(media: Record<string, string>) {
  const value = media["og_image"];
  if (!value) return HOME_SHARE_DEFAULT_IMAGE;
  try {
    const url = new URL(value, "https://www.gearheadrc.store");
    return url.protocol === "https:" ? url.href : HOME_SHARE_DEFAULT_IMAGE;
  } catch {
    return HOME_SHARE_DEFAULT_IMAGE;
  }
}

/** Fit the entire photo on a share-sized canvas without cropping it. */
export async function prepareSharePhoto(source: Blob): Promise<File> {
  const bitmap = await createImageBitmap(source);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Photo preparation is unavailable.");
    const scale = Math.min(1200 / bitmap.width, 630 / bitmap.height);
    const width = bitmap.width * scale;
    const height = bitmap.height * scale;
    context.drawImage(bitmap, (1200 - width) / 2, (630 - height) / 2, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error("Could not prepare photo."))),
        "image/jpeg",
        0.88,
      );
    });
    return new File([blob], "home-social-preview.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
