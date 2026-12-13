import { SiteHeader } from "@/components/layout/site-header";
import { Hero } from "@/features/home/hero";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
      </main>
    </>
  );
}
