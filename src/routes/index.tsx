import { createFileRoute } from "@tanstack/react-router";
import { CustomCursor } from "@/components/site/CustomCursor";
import { Navbar } from "@/components/site/Navbar";
import { VisionHero } from "@/components/site/VisionHero";
import { HomeExperience } from "@/components/site/HomeExperience";
import { Footer } from "@/components/site/Footer";
import { homeSharingQuery } from "@/lib/home-sharing-query";
import { homeShareHead } from "@/lib/home-sharing";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: async ({ context }) => ({
    sharing: await context.queryClient.fetchQuery(homeSharingQuery),
  }),
  head: ({ loaderData }) => homeShareHead(loaderData?.sharing ?? {}, "/"),
  errorComponent: () => <div role="alert">The homepage could not load. Please try again.</div>,
  notFoundComponent: () => <div>Homepage not found.</div>,
  component: Index,
});

function Index() {
  return (
    <div className="gearhead-home relative min-h-screen bg-background text-foreground">
      <CustomCursor />
      <Navbar />
      <main>
        <VisionHero />
        <HomeExperience />
      </main>
      <Footer />
    </div>
  );
}
