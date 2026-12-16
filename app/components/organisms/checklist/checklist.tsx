import { useState } from "react";
import { ActivityIcon, Button, Card, Icon, ProgressBar } from "@/components/atoms";
import { ExerciseCheck } from "@/components/molecules";
import { useSetChecks } from "@/hooks/use-workout";
import { rewardFor } from "@/lib/badge";
import { ACTIVITY, applyChecks, doneKeys, planDetail, planFor, planTitle, roundKey, taskKeys } from "@/lib/plan";
import { cn } from "@/lib/utils";
import { FinishDialog, type FinishDialogProps } from "../finish-dialog";
import type { ChecklistProps } from "./checklist.props";

export const Checklist = ({ workout, today, date }: ChecklistProps) => {
  const { mutate } = useSetChecks();
  const [finished, setFinished] = useState<Omit<FinishDialogProps, "onClose"> | null>(null);
  const { day, exercises } = planFor(workout, date);
  const look = ACTIVITY[day.type];
  const keys = taskKeys(workout, date);
  const done = new Set(doneKeys(workout, date));
  const isRest = day.type === "istirahat";
  const isFuture = date > today;
  const isDetailed = day.type === "otot" && exercises.length > 0;
  const isComplete = !isRest && done.size === keys.length;
  const rounds = isDetailed ? Array.from({ length: day.rounds }, (_, i) => i + 1) : [];
  const buttonLabel = isDetailed ? "Centang semua" : `Sudah ${planTitle(day).toLowerCase()} ${planDetail(day)}`;

  const toggle = (changed: Array<string>, checked: boolean) => {
    const after = { ...workout, checks: applyChecks(workout.checks, date, changed, checked) };
    const isFinished = checked && doneKeys(after, date).length === keys.length;
    mutate(
      { date, keys: changed, checked },
      // Dirayakan setelah benar-benar tersimpan.
      {
        onSuccess: () =>
          isFinished && setFinished({ workout: after, today, date, reward: rewardFor(workout, after, today) }),
      },
    );
  };

  return (
    <Card aria-label="Checklist">
      <div className="flex items-center gap-4">
        <ActivityIcon type={day.type} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold tracking-tight wrap-break-word sm:text-2xl">{planTitle(day)}</h2>
          <p className="text-muted">{isRest ? "Nggak ada latihan. Biarkan badan pulih." : planDetail(day)}</p>
        </div>
        {isDetailed && (
          <p className={cn("text-lg font-extrabold tabular-nums", look.text)}>
            {done.size}/{keys.length}
          </p>
        )}
      </div>

      {isDetailed && (
        <div className="mt-4">
          <ProgressBar value={done.size} max={keys.length} barClassName={look.solid} />
        </div>
      )}

      {rounds.map((round) => (
        <fieldset key={round} className="mt-5">
          <legend className="mb-2 flex items-center gap-1.5 font-bold">
            Putaran {round}
            {exercises.every((e) => done.has(roundKey(e.id, round))) && (
              <Icon name="check" size={18} className={cn("*:stroke-3", look.text)} />
            )}
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {exercises.map((exercise) => {
              const key = roundKey(exercise.id, round);
              return (
                <ExerciseCheck
                  key={key}
                  exercise={exercise}
                  checked={done.has(key)}
                  disabled={isFuture}
                  onChange={(checked) => toggle([key], checked)}
                />
              );
            })}
          </div>
        </fieldset>
      ))}

      {!isRest && isFuture && (
        <p className="bg-sunken text-muted mt-5 rounded-xl p-4 text-center text-sm font-semibold">
          Bisa dicentang pas harinya tiba.
        </p>
      )}

      {!isRest && !isFuture && (
        <Button
          variant="outline"
          size="lg"
          aria-pressed={isComplete}
          className={cn(
            "mt-5 font-bold",
            look.border,
            isComplete ? [look.soft, look.text] : [look.solid, "text-on-accent"],
          )}
          onClick={() => toggle(keys, !isComplete)}
        >
          {isComplete && <Icon name="check" className="*:stroke-3" />}
          {isComplete ? "Selesai. Ketuk untuk batal" : buttonLabel}
        </Button>
      )}
      {finished && <FinishDialog {...finished} onClose={() => setFinished(null)} />}
    </Card>
  );
};
