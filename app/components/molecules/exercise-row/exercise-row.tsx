import { Button, Icon, TextInput } from "@/components/atoms";
import type { Exercise } from "@/lib/plan";
import { Segmented, type SegmentedOption } from "../segmented";
import { Stepper } from "../stepper";
import type { ExerciseRowProps } from "./exercise-row.props";

const UNITS: Array<SegmentedOption<Exercise["unit"]>> = [
  { value: "x", label: "x" },
  { value: "detik", label: "detik" },
];

export const ExerciseRow = ({ exercise, isNew, onChange, onRemove }: ExerciseRowProps) => {
  const name = exercise.name.trim() || "latihan";

  return (
    <li className="flex flex-wrap items-center gap-2 p-3 sm:flex-nowrap sm:px-4">
      <TextInput
        aria-label="Nama latihan"
        placeholder="Nama latihan"
        className="basis-full sm:basis-auto"
        maxLength={40}
        // Hanya baris yang baru ditambahkan, supaya namanya langsung bisa diketik.
        autoFocus={isNew}
        value={exercise.name}
        onCommit={(value) => onChange({ name: value })}
      />
      <Stepper
        label={`jumlah ${name}`}
        max={999}
        step={exercise.unit === "detik" ? 5 : 1}
        value={exercise.amount}
        onChange={(amount) => onChange({ amount })}
      />
      <div className="w-32 shrink-0">
        <Segmented
          label={`Satuan ${name}`}
          options={UNITS}
          value={exercise.unit}
          onChange={(unit) => onChange({ unit })}
        />
      </div>
      <Button variant="danger" size="icon" className="ml-auto" aria-label={`Hapus ${name}`} onClick={onRemove}>
        <Icon name="trash-2" />
      </Button>
    </li>
  );
};
