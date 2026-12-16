// Tes memakai database sendiri: nama database di DATABASE_URL ditambah "_test".
// Jangan impor app/lib/db di folder tests, karena itu tersambung ke database asli.
import { execFile } from "node:child_process";
import process from "node:process";
import { promisify } from "node:util";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // file tidak ada, lewati
  }
}

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi. Lihat .env.example.");

const testUrl = new URL(process.env.DATABASE_URL);
testUrl.pathname += "_test";

export const TEST_DATABASE_URL = testUrl.href;

const run = promisify(execFile);

/** Menjalankan scripts/db.ts ke database tes, misal runDbScript("seed"). */
export async function runDbScript(command: "migrate" | "status" | "seed") {
  const env = { ...process.env, DATABASE_URL: TEST_DATABASE_URL };
  const { stdout } = await run("node", ["scripts/db.ts", command], { env });
  return stdout;
}
