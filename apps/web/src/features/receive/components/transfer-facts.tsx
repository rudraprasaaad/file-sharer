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
    ["Encryption", "AES-256-GCM, in this tab"],
    ["Key", "From the link. Never sent to us."],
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
      <p className="bg-canvas mt-1 flex gap-2.5 rounded-xl px-3.5 py-3 text-[13px] leading-relaxed">
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="stroke-ink mt-px size-4 shrink-0 fill-none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        We can’t see these files, so we can’t check them for anything harmful.
        Only open files from people you trust.
      </p>
    </section>
  );
}
