import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/shop/InfoPage";
import serviceRoom from "@/assets/showroom/shop-service-room.jpg.asset.json";
import counter from "@/assets/showroom/shop-counter.jpg.asset.json";
import shelves from "@/assets/showroom/shop-shelves.jpg.asset.json";
import { infoPageHead } from "@/lib/seo";

const title = "RC Service & Repairs in Muscat, Oman — Gearhead RC Hub";
const description =
  "Repairs, tuning and upgrades for RC cars and crawlers at Gearhead RC Hub, the RC hobby shop in Bausher, Muscat, Oman.";

export const Route = createFileRoute("/service")({
  staticData: { sitemap: true },
  head: () =>
    infoPageHead({
      title,
      description,
      path: "/service",
      imageAlt: "RC service bench at Gearhead RC Hub, Muscat",
      crumb: "RC service",
    }),
  component: () => (
    <InfoPage
      kicker="Service & tuning"
      title={
        <>
          Keep your <em>RC rolling.</em>
        </>
      }
      text="Bring your RC to our service room for repairs, tuning and custom upgrades. Ask us on WhatsApp and we'll check parts for your exact model."
      photos={[
        { src: serviceRoom.url, label: "Service room" },
        { src: counter.url, label: "Shop counter" },
        { src: shelves.url, label: "Parts shelves" },
      ]}
      points={[
        ["Repairs", "Broken parts, steering, motors and electronics checked and fixed."],
        ["Tuning", "Set-up for crawling, speed or drifting to suit how you drive."],
        ["Upgrades", "Model-matched tyres, gears, servos and batteries fitted."],
        ["Parts check", "Send your model on WhatsApp and we check what fits."],
      ]}
      whatsappText="Hello GearHead, I need RC service."
      ctaLabel="Service enquiry"
      more={{ label: "Browse spare parts", category: "parts" }}
    />
  ),
});
