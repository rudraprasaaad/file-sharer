import type { SubmitEvent } from "react";
import { StartOptions } from "../use-send-flow";
import { LIMITS, type ExpiryOption } from "@file-sharer/shared";
import { DEFAULT_EXPIRY, EXPIRY_CHOICES } from "../upload-config";
import { Button } from "@/components/ui/button";

interface SendOptionsProps {
  onSubmit: (options: StartOptions) => void;
  onAddFiles: (files: File[]) => void;
  canSend: boolean;
}

const fieldClass =
  "h-11 w-full rounded-xl bg-canvas px-3 text-[15px] text-ink shadow-[inset_0_0_0_1px_var(--color-line)]";

export function SendOptions({ onSubmit, onAddFiles, canSend }: SendOptionsProps) {
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) return;
    const data = new FormData(event.currentTarget);
    onSubmit({
      expiry: data.get("expiry") as ExpiryOption,
      password: String(data.get("password") ?? ""),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-auto flex flex-col gap-3 px-2.5 pb-2.5 pt-3"
    >
      <div className="flex flex-wrap gap-2">
        <label className="text-muted flex flex-[1_1_160px] flex-col gap-1.5 text-xs font-medium">
          Expires after{" "}
          <select
            name="expiry"
            defaultValue={DEFAULT_EXPIRY}
            className={fieldClass}
          >
            {EXPIRY_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-[1_1_160px] flex-col gap-1.5">
          Password (optional)
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="None"
            minLength={LIMITS.minPasswordLength}
            maxLength={LIMITS.maxPasswordLength}
            className={fieldClass}
          />
        </label>
      </div>
      <div className="flex gap-2">
        <Button
          type="submit"
          size="lg"
          className="flex-1"
          disabled={!canSend}
        >
          Encrypt and send
        </Button>
        <label className="hover:bg-canvas has-focus-visible:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-[3px] relative inline-flex h-12 cursor-pointer items-center rounded-xl px-4 text-[15px] font-medium shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition-colors duration-150">
          Add{" "}
          <input
            type="file"
            multiple
            className="sr-only"
            onChange={(event) => {
              onAddFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </label>
      </div>
    </form>
  );
}
