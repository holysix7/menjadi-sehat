import { useId } from "react";
import { Input } from "@/components/atoms";
import type { FormFieldProps } from "./form-field.props";

export const FormField = ({ label, hint, ...props }: FormFieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div>
      <label htmlFor={id} className="text-muted mb-1 block text-sm font-semibold">
        {label}
      </label>
      <Input id={id} aria-describedby={hint ? hintId : undefined} {...props} />
      {hint && (
        <p id={hintId} className="text-muted mt-1 text-sm">
          {hint}
        </p>
      )}
    </div>
  );
};
