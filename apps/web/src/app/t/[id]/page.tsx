import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { ReceiveView } from "@/features/receive/receive-view";

export const metadata: Metadata = {
  title: "Files for you",
  robots: { index: false, follow: false },
};

export default async function ReceivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <SiteHeader links={[{ label: "Send your own files", href: "/" }]} />
      <main id="main">
        <ReceiveView transferId={id} />
      </main>
    </>
  );
}
