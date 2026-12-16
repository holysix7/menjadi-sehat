import type { Workout } from "@/lib/plan";

export interface MonitoredAccount {
  id: string;
  name: string;
  workout: Workout;
}

export interface MonitorListProps {
  accounts: Array<MonitoredAccount>;
  today: string;
}
