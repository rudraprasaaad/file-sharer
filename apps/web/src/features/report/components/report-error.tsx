interface ReportErrorProps {
  id?: string;
  message: string;
}

export function ReportError({ id, message }: ReportErrorProps) {
  return (
    <p
      id={id}
      role="alert"
      className="animate-swap flex gap-2 text-[13px] leading-normal"
    >
      <span
        aria-hidden
        className="bg-ink mt-1.5 size-1.5 shrink-0 rounded-full"
      />
      {message}
    </p>
  );
}
