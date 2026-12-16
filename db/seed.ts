// Akun awal untuk login. Akun berikutnya didaftarkan admin lewat halaman Admin.
// Ubah nama dan email di sini sebelum menjalankan `pnpm db:seed`.
// Aman dijalankan berulang: email yang sudah ada dilewati, password-nya tidak direset.
import { createAccount } from "../app/lib/auth/account.server.ts";

const DEFAULT_PASSWORD = "abcdedfgh";

const USERS = [
  { name: "Fikri", email: "fikri@menjadisehat.local", isAdmin: true },
  { name: "Zahra", email: "zahra@menjadisehat.local", isAdmin: false },
];

export async function seed() {
  for (const { name, email, isAdmin } of USERS) {
    const created = await createAccount({ name, email: email.toLowerCase(), password: DEFAULT_PASSWORD }, isAdmin);
    console.log(`${created ? "dibuat " : "dilewati"}  ${email}`);
  }
}
