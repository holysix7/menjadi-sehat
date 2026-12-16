// Dipakai halaman Admin dan db/seed.ts. Seeder dijalankan langsung oleh Node yang tidak mengenal
// alias "@/", jadi impor di file ini ditulis relatif.
import type postgres from "postgres";
import { db } from "../db/db.server.ts";
import { FIRST_VERSION } from "../plan/plan.const.ts";
import type { AccountInput } from "./auth.schema.ts";
import { hashPassword } from "./password.server.ts";

/** Membuat akun beserta jadwal awalnya. Mengembalikan false kalau emailnya sudah dipakai. */
export async function createAccount({ name, email, password }: AccountInput, isAdmin = false) {
  const passwordHash = await hashPassword(password);
  return db().begin(async (tx) => {
    // Tanggal mulai ikut waktu Indonesia. Zona waktu database bisa UTC, misalnya di Neon.
    const [user] = await tx`
      INSERT INTO auth.users (name, email, password_hash, is_admin, started_on)
      VALUES (${name}, ${email}, ${passwordHash}, ${isAdmin}, (now() AT TIME ZONE 'Asia/Jakarta')::date)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `;
    if (!user) return false;
    const { from, week, exercises } = FIRST_VERSION;
    const json = (value: unknown) => tx.json(value as postgres.JSONValue);
    await tx`
      INSERT INTO workout.plan_versions (user_id, starts_on, week, exercises)
      VALUES (${user.id}, ${from}, ${json(week)}, ${json(exercises)})
    `;
    return true;
  });
}
