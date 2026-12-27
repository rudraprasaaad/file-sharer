import type { SubmitEvent } from "react";
import { Button } from "@/components/ui/button";

interface PasswordCardProps {
  wrong: boolean;
  lockedMessage?: string;
  checking: boolean;
  onSubmit: (password: string) => void;
}

export function PasswordCard({
  wrong,
  lockedMessage,
  checking,
  onSubmit,
}: PasswordCardProps) {
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(
      new FormData(event.currentTarget).get("password") ?? "",
    );
    if (password) onSubmit(password);
  };

  return (
    <section className="animate-swap bg-surface shadow-card ring-line gap-4.5 flex flex-col rounded-[20px] p-7 ring-1">
      <div className="flex flex-col gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">
          This transfer has a password
        </h1>
        <p className="text-muted text-[15px] leading-relaxed">
          The sender added one. Ask them for it if you don’t have it.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
        <label className="text-muted flex flex-col gap-1.5 text-xs font-medium">
          Password
          <input
            name="password"
            type="password"
            autoComplete="off"
            required
            maxLength={128}
            aria-invalid={wrong}
            aria-describedby={wrong ? "password-error" : undefined}
            className="bg-canvas text-ink aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] h-12 rounded-xl px-3.5 text-base"
          />
        </label>
        {lockedMessage ? (
          <p
            id="password-error"
            role="alert"
            className="animate-swap flex items-center gap-2 text-[13px]"
          >
            <span aria-hidden className="bg-ink size-1.5 rounded-full" />
            {lockedMessage}
          </p>
        ) : (
          wrong && (
            <p
              id="password-error"
              role="alert"
              className="animate-swap flex items-center gap-2 text-[13px]"
            >
              <span aria-hidden className="bg-ink size-1.5 rounded-full" />
              That password didn’t work. Check with the sender and try again.
            </p>
          )
        )}
        <Button type="submit" size="lg" disabled={checking}>
          {checking ? "Checking…" : "Unlock"}
        </Button>
      </form>
    </section>
  );
}
