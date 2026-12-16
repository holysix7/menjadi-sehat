import type { Challenge } from "@/lib/challenge";
import type { PlanVersion, SetChecksInput, Workout } from "@/lib/plan";
import { callApi, sendRequest } from "./query";

export const queryKeys = {
  workout: ["workout"] as const,
  challenge: ["challenge"] as const,
};

export const queryService = {
  workout: () => callApi<Workout>("/api/workout"),
  challenge: (date: string) => callApi<Challenge>(`/api/challenge?date=${date}`),
  savePlan: (version: PlanVersion) => sendRequest<{ ok: true }>("/api/plan", version),
  setChecks: (input: SetChecksInput) => sendRequest<{ ok: true }>("/api/checks", input),
};
