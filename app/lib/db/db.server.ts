// Koneksi PostgreSQL (driver postgres.js). Akhiran `.server` membuat React Router
// menolak build kalau file ini terbawa ke kode browser.
import process from "node:process";
import postgres from "postgres";

let sql: postgres.Sql | undefined;

// Variabel yang sudah diisi di terminal atau hosting tetap diutamakan daripada isi file.
function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      process.loadEnvFile(file);
    } catch {
      // file tidak ada, lewati
    }
  }
}

/** Koneksi baru dibuka saat query pertama, lalu dipakai bersama. */
export function db() {
  if (sql) return sql;
  loadEnv();
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum diisi. Salin .env.example ke .env.local lalu isi DATABASE_URL.");
  }
  sql = postgres(url, {
    max: 5,
    idle_timeout: 20,
    // current_date di database mengikuti waktu Indonesia, bukan UTC.
    connection: { TimeZone: "Asia/Jakarta" },
    onnotice: () => {},
  });
  return sql;
}

/** Menutup koneksi kalau memang pernah dibuka. */
export async function closeDb() {
  await sql?.end();
}
