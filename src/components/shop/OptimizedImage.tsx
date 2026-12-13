import { variantSources } from "@/lib/image-variants";
import { displayPhoto } from "@/lib/display-photo";

export function OptimizedImage({
  src,
  alt,
  sizes,
  priority = false,
  width,
  height,
  className,
  pictureClassName,
  parallax,
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  className?: string;
  pictureClassName?: string;
  parallax?: string;
}) {
  const sources = variantSources(src);
  const resolved = sources ? src : displayPhoto(src, 1200);
  const loading = priority ? "eager" : "lazy";
  const fetchPriority = priority ? "high" : "auto";
  if (!sources) {
    return (
      <img
        src={resolved}
        alt={alt}
        sizes={sizes}
        width={width}
        height={height}
        className={className}
        loading={loading}
        decoding={priority ? "auto" : "async"}
        fetchPriority={fetchPriority}
        data-parallax={parallax}
      />
    );
  }
  return (
    <picture className={pictureClassName}>
      <source type="image/avif" srcSet={sources.avif} sizes={sizes} />
      <source type="image/webp" srcSet={sources.webp} sizes={sizes} />
      <img
        src={resolved}
        alt={alt}
        sizes={sizes}
        width={width}
        height={height}
        className={className}
        loading={loading}
        decoding={priority ? "auto" : "async"}
        fetchPriority={fetchPriority}
        data-parallax={parallax}
      />
    </picture>
  );
}
