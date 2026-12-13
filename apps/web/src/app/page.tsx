import { SiteHeader } from "@/components/layout/site-header";
import { HowItWorks } from "@/features/home/bento/how-it-works";
import { Hero } from "@/features/home/hero";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <HowItWorks />
      </main>
    </>
  );
}
