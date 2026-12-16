import { FIRST_VERSION } from "@/lib/plan";
import { loginAs } from "../support/actions";
import { expect, TODAY, test } from "../support/fixtures";
import { Given, NEGATIVE, Then, When } from "../support/scenario";

const CHECK = { date: TODAY, keys: ["kardio"], checked: true };

test.describe("Proses API", () => {
  test("API-001 Memanggil API tanpa login", NEGATIVE, async ({ request }) => {
    await Then("workout, challenge, plan, dan checks semuanya dijawab 401", async () => {
      expect((await request.get("/api/workout")).status()).toBe(401);
      expect((await request.get(`/api/challenge?date=${TODAY}`)).status()).toBe(401);
      expect((await request.post("/api/plan", { data: FIRST_VERSION })).status()).toBe(401);
      expect((await request.post("/api/checks", { data: CHECK })).status()).toBe(401);
    });
  });

  test("API-002 Mengirim data yang tidak valid", NEGATIVE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await Then("checks menolak tanggal yang tidak ada, daftar kosong, dan isi yang bukan JSON", async () => {
      for (const data of [{ ...CHECK, date: "2026-02-31" }, { ...CHECK, keys: [] }, "bukan json"]) {
        expect((await page.request.post("/api/checks", { data })).status()).toBe(400);
      }
    });
    await Then("challenge menolak tanggal yang kosong atau tidak ada", async () => {
      for (const query of ["", "?date=2026-02-31"]) {
        expect((await page.request.get(`/api/challenge${query}`)).status()).toBe(400);
      }
    });
    await Then("plan menolak jadwal yang tidak 7 hari dan durasi atau jarak di luar batas", async () => {
      const [monday, ...rest] = FIRST_VERSION.week;
      const invalidDays = [{ minutes: 301 }, { minutes: 0 }, { km: 0 }, { km: 101 }, { cardioTarget: "langkah" }];
      for (const week of [rest, ...invalidDays.map((patch) => [{ ...monday, ...patch }, ...rest])]) {
        expect((await page.request.post("/api/plan", { data: { ...FIRST_VERSION, week } })).status()).toBe(400);
      }
    });
  });

  test("API-003 Mencoba mengubah data akun lain", NEGATIVE, async ({ page, account, createAccount, sql }) => {
    const other = await Given("login sebagai Budi, dan ada akun Ani", async () => {
      await loginAs(page, account);
      return createAccount({ name: "Ani" });
    });
    await When("Budi mengirim centangan dengan id akun Ani di dalamnya", async () => {
      const data = { ...CHECK, userId: other.id, user_id: other.id };
      expect((await page.request.post("/api/checks", { data })).ok()).toBe(true);
    });
    await Then("yang tercatat tetap akun Budi, dan data Ani tidak berubah", async () => {
      expect(await sql`SELECT 1 FROM workout.checks WHERE user_id = ${account.id}`).toHaveLength(1);
      expect(await sql`SELECT 1 FROM workout.checks WHERE user_id = ${other.id}`).toHaveLength(0);
    });
  });
});
