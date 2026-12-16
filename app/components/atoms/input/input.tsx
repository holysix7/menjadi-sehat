import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input
    className={cn(
      "border-line bg-surface focus:border-brand h-11 w-full min-w-0 rounded-xl border-2 px-3 text-base font-semibold focus:outline-none",
      className,
    )}
    {...props}
  />
);
