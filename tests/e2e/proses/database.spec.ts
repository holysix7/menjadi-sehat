import { submitLogin, weekSummary } from "../support/actions";
import { runDbScript } from "../support/database";
import { expect, test } from "../support/fixtures";
import { EDGE, Given, POSITIVE, Then, When } from "../support/scenario";

const DEFAULT_PASSWORD = "abcdedfgh";

/** Email akun dibaca dari output seeder, jadi daftar di db/seed.ts bebas diubah. */
const emailsIn = (output: string): Array<string> => output.match(/\S+@\S+/g) ?? [];

test.describe("Proses database", () => {
  test("DB-001 Migration dijalankan ulang", EDGE, async () => {
    const output = await When("menjalankan db:migrate di database yang sudah lengkap", () => runDbScript("migrate"));
    await Then("tidak ada yang diubah, dan db:status menandai semua migration sudah jalan", async () => {
      expect(output).toContain("Database sudah versi terbaru.");
      const status = await runDbScript("status");
      expect(status).toContain("[x] 0001_user_login.sql");
      expect(status).not.toContain("[ ]");
    });
  });

  test("DB-002 Akun dari seeder bisa langsung dipakai", POSITIVE, async ({ page }) => {
    const emails = await When("menjalankan db:seed", async () => emailsIn(await runDbScript("seed")));
    await Then("akun pertama bisa login dengan password default dan sudah punya jadwal awal", async () => {
      await submitLogin(page, emails[0], DEFAULT_PASSWORD);
      await expect(page).toHaveURL("/");
      await expect(weekSummary(page)).toContainText("0 dari 6 latihan selesai");
    });
  });

  test("DB-003 Seeder dijalankan ulang", EDGE, async ({ page, sql, passwordHash }) => {
    const email = await Given("akun terakhir dari seeder sudah mengganti password", async () => {
      const last = emailsIn(await runDbScript("seed")).at(-1) ?? "";
      await sql`UPDATE users SET password_hash = ${passwordHash} WHERE email = ${last}`;
      return last;
    });
    await When("menjalankan db:seed lagi", async () => {
      expect(await runDbScript("seed")).not.toContain("dibuat");
    });
    await Then("akun tidak dobel dan password barunya tetap berlaku", async () => {
      expect(await sql`SELECT 1 FROM users WHERE email = ${email}`).toHaveLength(1);
      await submitLogin(page, email);
      await expect(page).toHaveURL("/");
    });
  });
});
