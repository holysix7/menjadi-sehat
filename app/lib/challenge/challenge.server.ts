import type { User } from "@/lib/auth/session.server";
import { getWorkouts } from "@/lib/data/data.server";
import { weekOf } from "@/lib/date";
import { db } from "@/lib/db/db.server";
import { summarize } from "@/lib/plan";
import { challengeOf } from "./challenge";
import type { Challenge } from "./challenge.types";

const ACTIVE_DAYS = 28;

/**
 * Tantangan di minggu yang memuat `date`. Pesertanya akun yang latihan dalam 28 hari terakhir, supaya akun
 * yang sudah tidak dipakai tidak membuat targetnya mustahil. Yang dikirim ke akun lain hanya nama dan jumlah.
 */
export async function getChallenge(me: User, date: string): Promise<Challenge> {
  const members = await db()<Array<{ id: string; name: string }>>`
    SELECT id, name FROM auth.users
    WHERE id = ${me.id} OR EXISTS (
      SELECT 1 FROM workout.checks
      WHERE user_id = users.id AND date > ${date}::date - ${ACTIVE_DAYS}::int AND date <= ${date}::date
    )
    ORDER BY created_at, id
  `;
  const workouts = await getWorkouts(members.map(({ id }) => id));
  return challengeOf(
    members.flatMap(({ id, name }) => {
      const workout = workouts.get(id);
      if (!workout) return [];
      const { done, planned } = summarize(workout, weekOf(date));
      return { id, name, isMe: id === me.id, done, planned };
    }),
  );
}
