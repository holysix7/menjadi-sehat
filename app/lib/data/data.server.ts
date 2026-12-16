// Lapisan akses data latihan. Setiap fungsi wajib menerima userId dan setiap query
// memakainya, supaya satu akun tidak bisa membaca atau mengubah data akun lain.
import type postgres from "postgres";
import { db } from "@/lib/db/db.server";
import { DEFAULT_DAY, type PlanVersion, type SetChecksInput, type Workout } from "@/lib/plan";

export async function getWorkout(userId: string): Promise<Workout> {
  const sql = db();
  const [[user], versions, checks] = await Promise.all([
    sql<Array<{ startedOn: string }>>`
      SELECT to_char(started_on, 'YYYY-MM-DD') AS "startedOn" FROM auth.users WHERE id = ${userId}
    `,
    sql<Array<PlanVersion>>`
      SELECT to_char(starts_on, 'YYYY-MM-DD') AS "from", week, exercises
      FROM workout.plan_versions
      WHERE user_id = ${userId}
      ORDER BY starts_on
    `,
    sql<Array<{ date: string; keys: Array<string> }>>`
      SELECT to_char(date, 'YYYY-MM-DD') AS date, array_agg(key) AS keys
      FROM workout.checks
      WHERE user_id = ${userId}
      GROUP BY checks.date
    `,
  ]);
  return {
    startedOn: user.startedOn,
    versions: versions.map((v) => ({ ...v, week: v.week.map((day) => ({ ...DEFAULT_DAY, ...day })) })),
    checks: Object.fromEntries(checks.map(({ date, keys }) => [date, keys])),
  };
}

export async function savePlan(userId: string, version: PlanVersion) {
  const sql = db();
  const json = (value: unknown) => sql.json(value as postgres.JSONValue);
  await sql`
    INSERT INTO workout.plan_versions (user_id, starts_on, week, exercises)
    VALUES (${userId}, ${version.from}, ${json(version.week)}, ${json(version.exercises)})
    ON CONFLICT (user_id, starts_on) DO UPDATE SET week = excluded.week, exercises = excluded.exercises
  `;
}

export async function setChecks(userId: string, { date, keys, checked }: SetChecksInput) {
  const sql = db();
  if (checked) {
    await sql`
      INSERT INTO workout.checks (user_id, date, key)
      SELECT ${userId}::uuid, ${date}::date, unnest(${keys}::text[])
      ON CONFLICT DO NOTHING
    `;
  } else {
    await sql`DELETE FROM workout.checks WHERE user_id = ${userId} AND date = ${date} AND key = ANY(${keys}::text[])`;
  }
}
