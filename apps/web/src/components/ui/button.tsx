import { cn } from "@/lib/cn";
import { ComponentProps } from "react";

const variants = {
  primary: "bg-accent text-accent-ink hover:bg-accent/90",
  ink: "bg-ink text-canvas hover:bg-ink/90",
  outline:
    "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--color-line-strong)] hover:bg-canvas",
  ghost: "text-ink hover:bg-canvas",
} as const;

const sizes = {
  md: "h-11 px-4 text-[15px]",
  lg: "h-12 px-5 text-[15px]",
  icon: "size-11",
} as const;

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-xl font-semibold",
        "ease-out-strong transition-[transform,background-color] duration-150 active:scale-[0.97]",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
