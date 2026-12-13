import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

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
  xl: "h-13 px-[22px] text-[15px] rounded-[14px]",
  icon: "size-11",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-xl font-semibold",
    "transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97]",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant,
  size,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
}
