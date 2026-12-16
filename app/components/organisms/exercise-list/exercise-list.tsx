import { useState } from "react";
import { Button, Card, Icon } from "@/components/atoms";
import { ExerciseRow } from "@/components/molecules";
import { createId } from "@/lib/utils";
import type { ExerciseListProps } from "./exercise-list.props";

export const ExerciseList = ({ exercises, onChange }: ExerciseListProps) => {
  const [newId, setNewId] = useState<string | null>(null);

  const add = () => {
    const id = createId();
    setNewId(id);
    onChange((list) => [...list, { id, name: "", amount: 10, unit: "x" }]);
  };

  return (
    <Card aria-label="Daftar latihan otot" className="p-0 sm:p-0">
      <ul className="divide-line divide-y">
        {exercises.map((exercise) => (
          <ExerciseRow
            key={exercise.id}
            exercise={exercise}
            isNew={exercise.id === newId}
            onChange={(patch) => onChange((list) => list.map((e) => (e.id === exercise.id ? { ...e, ...patch } : e)))}
            onRemove={() => onChange((list) => list.filter((e) => e.id !== exercise.id))}
          />
        ))}
        <li className="p-3 sm:px-4">
          <Button variant="dashed" className="min-h-12 w-full text-base" onClick={add}>
            <Icon name="plus" /> Tambah latihan
          </Button>
        </li>
      </ul>
    </Card>
  );
};
