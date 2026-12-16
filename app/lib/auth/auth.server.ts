import postgres from "postgres";
import { db } from "@/lib/db/db.server";
import type { LoginInput, PasswordInput, ProfileInput, ResetPasswordInput } from "./auth.schema";
import { hashPassword, verifyPassword } from "./password.server";
import type { User } from "./session.server";

const UNIQUE_VIOLATION = "23505";

/** Mengembalikan id user, atau null kalau email atau password salah. */
export async function checkLogin({ email, password }: LoginInput) {
  const [user] = await db()<Array<{ id: string; passwordHash: string }>>`
    SELECT id, password_hash AS "passwordHash" FROM auth.users WHERE email = ${email}
  `;
  if (!user) {
    // Tetap menghitung hash, supaya lama jawabannya tidak membocorkan email mana yang terdaftar.
    await hashPassword(password);
    return null;
  }
  return (await verifyPassword(password, user.passwordHash)) ? user.id : null;
}

/** Mengembalikan false kalau emailnya sudah dipakai akun lain. */
export async function updateProfile(userId: string, { name, email }: ProfileInput) {
  try {
    await db()`UPDATE auth.users SET name = ${name}, email = ${email} WHERE id = ${userId}`;
    return true;
  } catch (error) {
    if (error instanceof postgres.PostgresError && error.code === UNIQUE_VIOLATION) return false;
    throw error;
  }
}

/** Mengembalikan false kalau password sekarang salah. */
export async function changePassword(userId: string, { currentPassword, newPassword }: PasswordInput) {
  const [user] = await db()<Array<{ passwordHash: string }>>`
    SELECT password_hash AS "passwordHash" FROM auth.users WHERE id = ${userId}
  `;
  if (!(await verifyPassword(currentPassword, user.passwordHash))) return false;
  await db()`UPDATE auth.users SET password_hash = ${await hashPassword(newPassword)} WHERE id = ${userId}`;
  return true;
}

/** Semua akun, untuk halaman Admin. */
export async function listAccounts(): Promise<Array<User>> {
  const accounts = await db()<Array<User>>`
    SELECT id, name, email, is_admin AS "isAdmin" FROM auth.users ORDER BY created_at, id
  `;
  return [...accounts];
}

/**
 * Untuk admin: mengganti password tanpa password lama, lalu mengeluarkan akun itu dari semua perangkat.
 * Mengembalikan nama pemilik akun, atau null kalau akunnya tidak ada.
 */
export async function resetPassword({ userId, newPassword }: ResetPasswordInput) {
  const passwordHash = await hashPassword(newPassword);
  return db().begin(async (tx) => {
    const [user] = await tx<Array<{ name: string }>>`
      UPDATE auth.users SET password_hash = ${passwordHash} WHERE id = ${userId} RETURNING name
    `;
    if (!user) return null;
    await tx`DELETE FROM auth.sessions WHERE user_id = ${userId}`;
    return user.name;
  });
}
