import { createFileRoute } from "@tanstack/react-router";

import { BeforeAfter } from "@/components/site/BeforeAfter";
import { Faq } from "@/components/site/Faq";
import { FinalCta } from "@/components/site/FinalCta";
import { Hero } from "@/components/site/Hero";
import { MeetDay } from "@/components/site/MeetDay";
import { Logo } from "@/components/site/Logo";
import { Navbar } from "@/components/site/Navbar";
import { Perspectives } from "@/components/site/Perspectives";
import { WaterBackdrop } from "@/components/site/WaterBackdrop";
import { ProductSection } from "@/components/site/ProductSection";
import { Trust } from "@/components/site/Trust";
import { useScrollScene } from "@/components/site/use-scroll-scene";
import { VideoCoaching } from "@/components/site/VideoCoaching";

const TITLE = "Lane8 — Every swim has a story";
const DESCRIPTION =
  "Lane8 is one connected platform for swimmers, coaches, parents and clubs. Train, track, improve and compete — and make every improvement count.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  useScrollScene();

  return (
    <div className="relative min-h-screen bg-background">
      <WaterBackdrop />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <ProductSection />
        <Perspectives />
        <BeforeAfter />
        <VideoCoaching />
        <MeetDay />
        <Trust />
        <Faq />
        <FinalCta />
      </main>
    </div>
  );
}
