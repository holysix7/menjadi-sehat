import type { ComponentProps } from "react";

export interface FormFieldProps extends ComponentProps<"input"> {
  label: string;
  hint?: string;
}
