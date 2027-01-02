import { formatDateTime } from "@/lib/format-time";

export function TransferFacts({
  expiresAt,
  hasPassword,
}: {
  expiresAt: Date;
  hasPassword: boolean;
}) {
  const facts = [
    ["Expires", formatDateTime(expiresAt)],
    ["Unlocked", "In this tab (AES-256-GCM)"],
    ["Key", "In the link. Never sent to us."],
    ["Password", hasPassword ? "Yes" : "None"],
    ["Afterwards", "Deleted from storage"],
  ] as const;

  return (
    <section className="bg-surface ring-line p-5.5 flex flex-col gap-3 rounded-[20px] ring-1">
      <h2 className="text-[15px] font-semibold">About this transfer</h2>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2.5 text-[13px]">
        {facts.map(([term, detail]) => (
          <div key={term} className="contents">
            <dt className="text-muted">{term}</dt>
            <dd className="tabular-nums">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="text-muted mt-1 text-[13px] leading-normal">
        We can’t see these files, so we can’t check them for anything harmful.
        Only open files from people you trust.
      </p>
    </section>
  );
}
