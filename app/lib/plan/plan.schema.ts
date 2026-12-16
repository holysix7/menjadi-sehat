// Pemeriksaan isi request sebelum masuk database. Batasnya sama dengan batas di form.
import { z } from "zod";
import { isDateKey } from "@/lib/date";
import type { PlanVersion, SetChecksInput } from "./plan.types";

const dateKey = z.string().refine(isDateKey, "Format tanggal harus YYYY-MM-DD");

export const planVersionSchema: z.ZodType<PlanVersion> = z.object({
  from: dateKey,
  week: z
    .array(
      z.object({
        type: z.enum(["kardio", "otot", "istirahat"]),
        cardioName: z.string().max(40),
        minutes: z.int().min(1).max(300),
        rounds: z.int().min(1).max(10),
      }),
    )
    .length(7),
  exercises: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        name: z.string().max(40),
        amount: z.int().min(1).max(999),
        unit: z.enum(["x", "detik"]),
      }),
    )
    .max(50, "Maksimal 50 latihan"),
});

export const setChecksSchema: z.ZodType<SetChecksInput> = z.object({
  date: dateKey,
  keys: z.array(z.string().min(1).max(50)).min(1).max(500),
  checked: z.boolean(),
});
