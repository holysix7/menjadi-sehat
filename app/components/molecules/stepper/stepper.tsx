import { useState } from "react";
import { Button, Icon } from "@/components/atoms";
import type { StepperProps } from "./stepper.props";

export const Stepper = ({ label, value, min = 1, max, step = 1, suffix, onChange }: StepperProps) => {
  // Teks sementara supaya kolom boleh kosong selagi mengetik; disimpan saat selesai.
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    if (clamped !== value) onChange(clamped);
  };

  return (
    <div className="bg-sunken inline-flex items-center rounded-xl">
      <Button
        variant="ghost"
        size="icon"
        className="text-ink hover:bg-surface"
        aria-label={`Kurangi ${label}`}
        disabled={value <= min}
        onClick={() => commit(value - step)}
      >
        <Icon name="minus" size={18} />
      </Button>
      <input
        inputMode="numeric"
        aria-label={label}
        className="h-11 w-10 bg-transparent text-center text-base font-bold tabular-nums"
        value={draft ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onBlur={() => {
          if (draft) commit(Number(draft));
          setDraft(null);
        }}
      />
      {suffix && <span className="text-muted pr-1 text-sm">{suffix}</span>}
      <Button
        variant="ghost"
        size="icon"
        className="text-ink hover:bg-surface"
        aria-label={`Tambah ${label}`}
        disabled={value >= max}
        onClick={() => commit(value + step)}
      >
        <Icon name="plus" size={18} />
      </Button>
    </div>
  );
};
