import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Card = ({ className, ...props }: ComponentProps<"section">) => (
  <section className={cn("bg-surface rounded-2xl p-4 sm:p-6", className)} {...props} />
);
