import { Container } from "@/components/layout/container";
import { BentoTile } from "./bento-tile";
import { ExpiryVisual } from "./expiry-visual";
import { KeyVisual } from "./key-visual";
import { NoAccountVisual } from "./no-account-visual";
import { SealedVisual } from "./sealed-visual";

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title">
      <Container className="pb-14 flex flex-col gap-7">
        <h2
          id="how-it-works-title"
          className="text-[32px] font-bold tracking-[-0.035em]"
        >
          What happens to your file
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
          <BentoTile
            className="md:col-span-4"
            title="Sealed in your browser"
            description="Your file is cut into chunks and each one is locked with AES-256-GCM. A chunk that is altered, swapped or cut off simply won’t open."
          >
            <SealedVisual />
          </BentoTile>

          <BentoTile
            className="md:col-span-2"
            title="The key rides after the #"
            description="Browsers never send the fragment to any server, so we can’t read your files."
          >
            <KeyVisual />
          </BentoTile>

          <BentoTile
            className="md:col-span-2"
            title="Gone on time"
            description="Pick an hour, a day or a week. Then the link stops working and every chunk is erased from storage."
          >
            <ExpiryVisual />
          </BentoTile>

          <BentoTile
            className="md:col-span-4"
            title="No account, no tracking"
            description="Nothing to sign up for, and no third-party scripts on the page that holds your key."
          >
            <NoAccountVisual />
          </BentoTile>
        </div>
      </Container>
    </section>
  );
}
