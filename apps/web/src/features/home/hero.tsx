import { Container } from "@/components/layout/container";
import { siteConfig } from "@/config/site";
import { SendCard } from "@/features/upload/send-card";
import { HeroStage } from "./hero-stage";

export function Hero() {
  return (
    <Container className="pb-22 pt-12">
      <div className="flex flex-wrap items-stretch gap-14">
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-7">
          <div className="flex flex-col gap-4">
            <h1 className="tracking-display text-[clamp(40px,5.2vw,64px)] font-bold leading-[1.02]">
              Send files only{" "}
              <span className="whitespace-nowrap">
                your{" "}
                <span className="bg-accent text-accent-ink rounded-xl px-3">
                  #link
                </span>
              </span>{" "}
              can open
            </h1>
            <p className="text-muted max-w-115 text-lg leading-relaxed">
              {siteConfig.description}
            </p>
          </div>
          <SendCard />
        </div>

        <HeroStage />
      </div>
    </Container>
  );
}
