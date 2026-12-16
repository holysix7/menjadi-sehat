import { z } from "zod";

// Aturan email sama dengan CHECK di tabel users: huruf kecil dan tanpa spasi.
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .regex(/^[^@\s]+@[^@\s]+$/, "Format email belum benar");

const currentPassword = z.string().min(1, "Password wajib diisi").max(200);

const newPassword = z.string().min(8, "Password baru minimal 8 karakter").max(200, "Password maksimal 200 karakter");

export const loginSchema = z.object({ email, password: currentPassword });

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(60, "Nama maksimal 60 karakter"),
  email,
});

export const passwordSchema = z.object({ currentPassword, newPassword });

// Dua skema berikut hanya untuk admin.
export const accountSchema = profileSchema.extend({ password: newPassword });

export const resetPasswordSchema = z.object({ userId: z.uuid("Akun tidak ditemukan."), newPassword });

export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordInput = z.infer<typeof passwordSchema>;
export type AccountInput = z.infer<typeof accountSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
