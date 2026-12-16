// Lapisan akses data latihan. Setiap fungsi wajib menerima userId dan setiap query
// memakainya, supaya satu akun tidak bisa membaca atau mengubah data akun lain.
import type postgres from "postgres";
import { db } from "@/lib/db/db.server";
import { DEFAULT_DAY, type PlanVersion, type SetChecksInput, type Workout } from "@/lib/plan";

/** Data latihan beberapa akun sekaligus, dengan tiga query saja berapa pun jumlah akunnya. */
export async function getWorkouts(userIds: Array<string>): Promise<Map<string, Workout>> {
  const sql = db();
  const [users, versions, checks] = await Promise.all([
    sql<Array<{ id: string; startedOn: string }>>`
      SELECT id, to_char(started_on, 'YYYY-MM-DD') AS "startedOn" FROM auth.users WHERE id = ANY(${userIds}::uuid[])
    `,
    sql<Array<PlanVersion & { userId: string }>>`
      SELECT user_id AS "userId", to_char(starts_on, 'YYYY-MM-DD') AS "from", week, exercises
      FROM workout.plan_versions
      WHERE user_id = ANY(${userIds}::uuid[])
      ORDER BY starts_on
    `,
    sql<Array<{ userId: string; date: string; keys: Array<string> }>>`
      SELECT user_id AS "userId", to_char(date, 'YYYY-MM-DD') AS date, array_agg(key) AS keys
      FROM workout.checks
      WHERE user_id = ANY(${userIds}::uuid[])
      GROUP BY user_id, checks.date
    `,
  ]);
  const workouts = new Map<string, Workout>(
    users.map(({ id, startedOn }) => [id, { startedOn, versions: [], checks: {} }]),
  );
  for (const { userId, week, ...version } of versions) {
    workouts.get(userId)?.versions.push({ ...version, week: week.map((day) => ({ ...DEFAULT_DAY, ...day })) });
  }
  for (const { userId, date, keys } of checks) {
    const workout = workouts.get(userId);
    if (workout) workout.checks[date] = keys;
  }
  return workouts;
}

export async function getWorkout(userId: string): Promise<Workout> {
  const workout = (await getWorkouts([userId])).get(userId);
  if (!workout) throw new Error("Akun tidak ditemukan");
  return workout;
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
