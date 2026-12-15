import { createFileRoute } from "@tanstack/react-router";

import { BeforeAfter } from "@/components/site/BeforeAfter";
import { Hero } from "@/components/site/Hero";
import { Logo } from "@/components/site/Logo";
import { Navbar } from "@/components/site/Navbar";
import { Perspectives } from "@/components/site/Perspectives";
import { WaterBackdrop } from "@/components/site/WaterBackdrop";
import { ProductSection } from "@/components/site/ProductSection";
import { useScrollScene } from "@/components/site/use-scroll-scene";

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
      </main>
      <footer className="relative z-10 border-t border-foreground/10 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Logo className="text-xl text-foreground" />
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Sample data · All names fictional
          </p>
        </div>
      </footer>
    </div>
  );
}
