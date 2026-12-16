import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-40",
  {
    variants: {
      variant: {
        primary: "bg-brand text-on-accent",
        soft: "bg-sunken text-ink",
        ghost: "text-muted hover:bg-sunken",
        danger: "text-muted hover:bg-otot-soft hover:text-otot",
        dashed: "border-line text-brand hover:bg-sunken/50 border-2 border-dashed",
        outline: "border-2",
      },
      size: {
        md: "min-h-11 px-4 text-sm",
        lg: "min-h-14 w-full px-4 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "soft", size: "md" },
  },
);
