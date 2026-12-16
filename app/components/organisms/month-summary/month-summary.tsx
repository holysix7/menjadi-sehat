import { Card } from "@/components/atoms";
import { cn, formatNumber } from "@/lib/utils";
import type { MonthSummaryProps } from "./month-summary.props";

export const MonthSummary = ({ summary, streak }: MonthSummaryProps) => {
  const figures = [
    { label: "latihan selesai", value: summary.done, color: "text-brand" },
    { label: "menit kardio", value: summary.minutes, color: "text-kardio" },
    // Hanya muncul kalau bulan itu ada kardio dengan target jarak.
    ...(summary.km > 0 ? [{ label: "km kardio", value: formatNumber(summary.km), color: "text-kardio" }] : []),
    { label: "putaran otot", value: summary.rounds, color: "text-otot" },
    { label: "beruntun sekarang", value: streak, color: "text-istirahat" },
  ];

  return (
    <Card aria-label="Ringkasan bulan" className="p-5">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:flex sm:justify-between">
        {figures.map(({ label, value, color }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-muted text-sm">{label}</dt>
            <dd className={cn("text-3xl font-extrabold tabular-nums", color)}>{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
};
