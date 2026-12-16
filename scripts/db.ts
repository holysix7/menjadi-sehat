// Alat database sederhana tanpa ORM.
//
//   pnpm db:migrate       jalankan migration yang belum diterapkan
//   pnpm db:status        lihat migration mana yang sudah/belum jalan
//   pnpm db:seed          isi akun awal (db/seed.ts)
//   pnpm db:new <nama>    buat file migration baru kosong
//
// Migration = file .sql di db/migrations, dijalankan urut nama file, masing-masing di dalam
// satu transaksi. Riwayatnya ada di tabel meta.schema_migrations. Jangan ubah file yang sudah
// dijalankan, buat file baru untuk perubahan berikutnya. Tabel selalu ditulis lengkap dengan
// schema-nya (auth.users, workout.checks), jangan ditaruh di public.
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { closeDb, db } from "../app/lib/db/db.server.ts";
import { seed } from "../db/seed.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const MIGRATIONS_DIR = path.join(ROOT, "db", "migrations");
const LOCK_ID = 16_122_026; // kunci supaya dua proses migrate tidak jalan bersamaan

async function listFiles() {
  const files = await readdir(MIGRATIONS_DIR);
  return files.filter((f) => f.endsWith(".sql")).sort();
}

async function migrate() {
  const files = await listFiles();
  // Satu koneksi khusus, karena kunci advisory melekat ke koneksinya.
  const sql = await db().reserve();
  try {
    await sql`SELECT pg_advisory_lock(${LOCK_ID})`;
    await sql`CREATE SCHEMA IF NOT EXISTS meta`;
    // Database lama menyimpan riwayatnya di public.
    await sql`ALTER TABLE IF EXISTS public.schema_migrations SET SCHEMA meta`;
    await sql`
      CREATE TABLE IF NOT EXISTS meta.schema_migrations (
        name        text PRIMARY KEY,
        applied_at  timestamptz NOT NULL DEFAULT now()
      )
    `;
    const applied = new Set((await sql`SELECT name FROM meta.schema_migrations`).map((row) => row.name));
    const pending = files.filter((f) => !applied.has(f));

    for (const file of pending) {
      const content = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
      process.stdout.write(`→ ${file} ... `);
      await sql`BEGIN`;
      try {
        await sql.unsafe(content);
        await sql`INSERT INTO meta.schema_migrations (name) VALUES (${file})`;
        await sql`COMMIT`;
      } catch (error) {
        console.log("gagal, dibatalkan");
        await sql`ROLLBACK`;
        throw error;
      }
      console.log("ok");
    }
    console.log(pending.length ? `${pending.length} migration diterapkan.` : "Database sudah versi terbaru.");
  } finally {
    await sql`SELECT pg_advisory_unlock(${LOCK_ID})`;
    sql.release();
  }
}

// Hanya membaca, tidak membuat tabel apa pun.
async function status() {
  const sql = db();
  const [info] = await sql`
    SELECT current_database() AS name, to_regclass('meta.schema_migrations') IS NOT NULL AS "hasHistory"
  `;
  const rows = info.hasHistory ? await sql`SELECT name FROM meta.schema_migrations` : [];
  const applied = new Set(rows.map((row) => row.name));
  console.log(`Terhubung ke database "${info.name}".`);
  for (const file of await listFiles()) console.log(`${applied.has(file) ? "[x]" : "[ ]"} ${file}`);
}

async function create(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  if (!slug) throw new Error("Beri nama migration, contoh: pnpm db:new tabel_jadwal");
  const last = (await listFiles()).at(-1);
  const number = String((last ? Number.parseInt(last, 10) : 0) + 1).padStart(4, "0");
  const file = `${number}_${slug}.sql`;
  await writeFile(path.join(MIGRATIONS_DIR, file), `-- ${file}\n\n`, { flag: "wx" });
  console.log(`Dibuat: db/migrations/${file}`);
}

const [command, ...args] = process.argv.slice(2);

try {
  if (command === "migrate") await migrate();
  else if (command === "status") await status();
  else if (command === "seed") await seed();
  else if (command === "new") await create(args.join(" "));
  else throw new Error("Perintah yang ada: migrate, status, seed, new");
} catch (error) {
  console.error(error instanceof Error ? error.message || error : error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
