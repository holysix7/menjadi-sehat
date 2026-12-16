import { useOutletContext } from "react-router";
import type { Workout } from "@/lib/plan";

export interface AppContext {
  workout: Workout;
  today: string;
}

/** Data dari routes/layout.tsx, yang sudah memastikan `workout` selesai dimuat. */
export function useAppContext() {
  return useOutletContext<AppContext>();
}
