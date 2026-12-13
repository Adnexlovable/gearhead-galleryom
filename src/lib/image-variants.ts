import { imageVariantWidths } from "./image-variants.generated";

/** Responsive sources for a catalogue photo in public/images. Null for remote or unknown files. */
export function variantSources(src: string): { avif: string; webp: string } | null {
  const match = /^\/images\/([^/]+)\.(jpe?g|png)$/i.exec(src);
  if (!match) return null;
  const widths = imageVariantWidths[match[1]];
  if (!widths?.length) return null;
  const name = match[1];
  const largest = widths[widths.length - 1];
  return {
    avif: `/images/opt/${name}-${largest}.avif ${largest}w`,
    webp: widths.map((width) => `/images/opt/${name}-${width}.webp ${width}w`).join(", "),
  };
}
