import { cn } from "@/lib/cn";
import { ComponentProps } from "react";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("max-w-300 mx-auto w-full px-6", className)}
      {...props}
    />
  );
}
