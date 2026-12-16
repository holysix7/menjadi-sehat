import { cn } from "@/lib/utils";
import type { NoticeProps } from "./notice.props";

export const Notice = ({ message, tone = "error", action }: NoticeProps) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className={cn(
      "mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 text-sm font-semibold",
      tone === "error" ? "bg-otot-soft text-otot" : "bg-sunken text-brand",
    )}
  >
    {message}
    {action}
  </div>
);
