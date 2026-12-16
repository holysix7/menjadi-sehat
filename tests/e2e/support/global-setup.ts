import postgres from "postgres";
import { runDbScript, TEST_DATABASE_URL } from "./database";

// Database tes dibuat ulang dari nol setiap kali tes dijalankan.
export default async function globalSetup() {
  const url = new URL(TEST_DATABASE_URL);
  const name = decodeURIComponent(url.pathname.slice(1));
  if (!name.endsWith("_test")) throw new Error(`"${name}" bukan database tes.`);

  url.pathname = "/postgres";
  const sql = postgres(url.href, { max: 1, onnotice: () => {} });
  try {
    await sql`DROP DATABASE IF EXISTS ${sql(name)} WITH (FORCE)`;
    await sql`CREATE DATABASE ${sql(name)}`;
  } finally {
    await sql.end();
  }
  await runDbScript("migrate");
}
