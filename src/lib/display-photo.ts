/**
 * Owner uploads in Supabase Storage are often multi-megabyte originals.
 * The public render endpoint resizes them and content-negotiates WebP.
 * Local and already-resized URLs are unchanged.
 */
export function displayPhoto(url: string, width = 1200): string {
  if (!url || url.startsWith("/") || url.startsWith("data:")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.pathname.includes("/storage/v1/render/image/public/")) return url;
    const marker = "/storage/v1/object/public/";
    if (!parsed.pathname.includes(marker)) return url;
    parsed.pathname = parsed.pathname.replace(marker, "/storage/v1/render/image/public/");
    parsed.searchParams.set("width", String(width));
    parsed.searchParams.set("quality", "60");
    parsed.searchParams.set("resize", "contain");
    return parsed.href;
  } catch {
    return url;
  }
}
