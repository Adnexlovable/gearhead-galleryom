import { HeroShowcase } from "./HeroShowcase";
import { useSiteMedia } from "@/lib/site-media";
import { HERO_IMAGE } from "@/lib/media-paths";
import { displayPhoto } from "@/lib/display-photo";

export function VisionHero({ mode }: { mode?: "investor" | "app" }) {
  const media = useSiteMedia();
  const videoActive = media.hero_video_active === "true" && Boolean(media.hero_video);
  const mobile = media.hero_mobile ? displayPhoto(media.hero_mobile, 1080) : HERO_IMAGE.mobileWebp;
  const desktop = media.hero_desktop ? displayPhoto(media.hero_desktop, 1600) : HERO_IMAGE.desktopWebp;
  const custom = Boolean(media.hero_mobile || media.hero_desktop);

  return (
    <section
      id="top"
      className={`ghh-hero ghh-dual-hero ${mode === "app" ? "ghh-shop-hero" : ""}`}
      aria-label="Gearhead RC Hub, RC hobby shop in Bausher, Muscat, Oman"
    >
      <picture>
        {!custom && (
          <source media="(min-width: 1024px)" srcSet={HERO_IMAGE.desktopAvif} type="image/avif" />
        )}
        <source media="(min-width: 1024px)" srcSet={desktop} type={custom ? undefined : "image/webp"} />
        {!custom && (
          <source media="(max-width: 1023px)" srcSet={HERO_IMAGE.mobileAvif} type="image/avif" />
        )}
        <source media="(max-width: 1023px)" srcSet={mobile} type={custom ? undefined : "image/webp"} />
        <img
          src={media.hero_mobile ? displayPhoto(media.hero_mobile, 1080) : HERO_IMAGE.mobileJpg}
          alt="RC cars and crawlers at Gearhead RC Hub, an RC hobby shop in Bausher, Muscat, Oman"
          className="ghh-dual-image"
          width={1080}
          height={1920}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      {videoActive && (
        <video
          className="ghh-dual-video"
          src={media.hero_video}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          aria-hidden="true"
        />
      )}
      <div className="ghh-dual-shade" aria-hidden="true" />
      <div className="ghh-dual-copy">
        <h1 className="ghh-dual-title">
          <span className="ghh-dual-title-main">GEARHEAD</span>
          <span className="ghh-dual-title-accent">RC HUB</span>
        </h1>
        <span className="ghh-dual-brand">
          A brand of <span className="ghh-dual-brand-accent">ADNEX.WORLD</span>
        </span>
        <span className="ghh-dual-tagline">RC HOBBY SHOP · MUSCAT, OMAN</span>
      </div>
      <div className="ghh-showcase-on">
        <HeroShowcase variant={mode === "app" ? "app" : "investor"} />
      </div>
    </section>
  );
}
