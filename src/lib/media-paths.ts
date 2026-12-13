/** Built-in photos. Owner uploads still override these when a site_media slot is set. */
export const HERO_IMAGE = {
  mobileAvif: "/images/hero/cover-mobile.avif",
  mobileWebp: "/images/hero/cover-mobile.webp",
  mobileJpg: "/images/hero/cover-mobile.jpg",
  desktopAvif: "/images/hero/cover-desktop.avif",
  desktopWebp: "/images/hero/cover-desktop.webp",
  desktopJpg: "/images/hero/cover-desktop.jpg",
} as const;

export const CONCEPT_IMAGE = {
  desert: "/images/concepts/desert.webp",
  showroom: "/images/concepts/showroom.webp",
  display: "/images/concepts/display.webp",
  interior: "/images/concepts/interior.webp",
  terrain: "/images/concepts/terrain.webp",
} as const;

export const SHOP_BACKGROUND = {
  floor: "/images/opt/shop-bridge-track.webp",
  service: "/images/opt/shop-service-room.webp",
  counter: "/images/opt/shop-counter.webp",
  shelves: "/images/opt/shop-shelves.webp",
} as const;

export const BRAND_LOGO = {
  header: "/brand/header-logo.webp",
  footer: "/brand/footer-logo.webp",
} as const;

/** Landmark named in the shop address: Al Maha fuel station, Bausher Street. */
export const SHOP_MAPS_URL = "https://maps.google.com/?q=Al+Maha+Petrol+Station+Bausher+Muscat";
