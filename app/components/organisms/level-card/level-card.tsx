import { useRef, useState } from "react";
import { Card, LevelFigure, ProgressBar } from "@/components/atoms";
import { LEVELS, type LevelNumber } from "@/lib/fitness";
import { cn, formatNumber } from "@/lib/utils";
import { ShareLevel } from "../share-level";
import type { LevelCardProps } from "./level-card.props";

export const LevelCard = ({ fitness, title, date, canShare }: LevelCardProps) => {
  const { points, level: current, next } = fitness;
  // Level yang sedang dilihat. null = level sekarang, jadi ikut berubah saat naik atau turun.
  const [picked, setPicked] = useState<LevelNumber | null>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const shown = LEVELS.find((l) => l.number === picked) ?? current;
  const isCurrent = shown.number === current.number;
  const start = current.minPoints;
  const target = next?.minPoints ?? points;

  return (
    <Card aria-label={title}>
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
        <div
          ref={figureRef}
          className={cn("grid size-40 shrink-0 place-items-center rounded-full", shown.soft, shown.text)}
        >
          <LevelFigure key={shown.number} level={shown.number} className="size-32" />
        </div>
        <div className="w-full min-w-0 text-center sm:text-left">
          <p className="text-muted font-semibold">{isCurrent ? title : `Level ${shown.number}`}</p>
          <h2 className={cn("text-3xl font-extrabold tracking-tight", shown.text)}>{shown.name}</h2>
          <p className="mt-1">{shown.description}</p>
          <div className="mt-4">
            {isCurrent ? (
              <>
                <ProgressBar
                  value={next ? points - start : 1}
                  max={next ? target - start : 1}
                  barClassName={current.solid}
                />
                <p className="mt-2 text-sm font-semibold">
                  {formatNumber(points)} poin.{" "}
                  {next
                    ? `${formatNumber(next.minPoints - points)} poin lagi ke ${next.name}.`
                    : "Ini level tertinggi."}
                </p>
                {canShare && (
                  <div className="mt-4 flex justify-center sm:justify-start">
                    <ShareLevel
                      getFigure={() => figureRef.current?.querySelector("svg")}
                      level={current}
                      points={points}
                      date={date}
                    />
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm font-semibold">Butuh {shown.minPoints} poin.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-5 gap-1 sm:gap-2">
        {LEVELS.map((level) => (
          <button
            key={level.number}
            type="button"
            aria-pressed={level.number === shown.number}
            aria-label={`Level ${level.number}, ${level.name}, ${level.minPoints} poin`}
            onClick={() => setPicked(level.number === current.number ? null : level.number)}
            className={cn(
              "text-muted hover:bg-sunken/60 flex min-h-14 min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-2 transition-colors",
              level.number === shown.number && "bg-sunken text-ink hover:bg-sunken",
            )}
          >
            <span
              className={cn(
                "border-line grid size-8 place-items-center rounded-full border-2 text-sm font-extrabold",
                level.number <= current.number && [level.solid, "text-on-accent border-transparent"],
              )}
            >
              {level.number}
            </span>
            <span className="text-center text-xs leading-tight font-semibold">{level.name}</span>
          </button>
        ))}
      </div>

      <p className="text-muted mt-4 text-sm">
        30 menit kardio, 3 km kardio, atau 3 putaran otot = 1 poin, maksimal 2 poin sehari. Yang dihitung 28 hari
        terakhir, jadi level bisa turun kalau lama berhenti.
      </p>
    </Card>
  );
};
