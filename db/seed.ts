// Akun awal untuk login, karena aplikasi ini tidak punya halaman daftar.
// Ubah nama dan email di sini sebelum menjalankan `pnpm db:seed`.
// Aman dijalankan berulang: email yang sudah ada dilewati, password-nya tidak direset.
import type postgres from "postgres";
import { hashPassword } from "../app/lib/auth/password.server.ts";
import { db } from "../app/lib/db/db.server.ts";
import { FIRST_VERSION } from "../app/lib/plan/plan.const.ts";

const DEFAULT_PASSWORD = "abcdedfgh";

const USERS = [
  { name: "Fikri", email: "fikri@menjadisehat.local" },
  { name: "Zahra", email: "zahra@menjadisehat.local" },
];

export async function seed() {
  for (const { name, email } of USERS) {
    const passwordHash = await hashPassword(DEFAULT_PASSWORD);
    const created = await db().begin(async (tx) => {
      const [user] = await tx`
        INSERT INTO auth.users (name, email, password_hash)
        VALUES (${name}, ${email.toLowerCase()}, ${passwordHash})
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
    console.log(`${created ? "dibuat " : "dilewati"}  ${email}`);
  }
}
