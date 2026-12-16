import { cn } from "@/lib/utils";
import type { ButtonProps } from "./button.props";
import { buttonVariants } from "./button.variants";

export const Button = ({ className, variant, size, ...props }: ButtonProps) => (
  <button type="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
);
