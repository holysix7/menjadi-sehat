import { useState } from "react";
import { Input } from "../input";
import type { TextInputProps } from "./text-input.props";

export const TextInput = ({ value, onCommit, ...props }: TextInputProps) => {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <Input
      value={draft ?? value}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      onBlur={() => {
        if (draft !== null && draft !== value) onCommit(draft);
        setDraft(null);
      }}
      {...props}
    />
  );
};
