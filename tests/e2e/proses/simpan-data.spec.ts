import { checklist, loginAs } from "../support/actions";
import { expect, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, Then, When } from "../support/scenario";

const DONE = { name: "Selesai. Ketuk untuk batal" };
const NOT_DONE = { name: "Sudah lari-jalan 30 menit" };

test.describe("Proses muat dan simpan data", () => {
  test.beforeEach(({ page, account }) => Given("sudah login", () => loginAs(page, account)));

  test("DATA-001 Server gagal menyimpan centangan", NEGATIVE, async ({ page }) => {
    await Given("Hari ini terbuka dan server sedang bermasalah", async () => {
      await page.goto("/");
      await page.route("**/api/checks", (route) => route.fulfill({ status: 500, body: "" }));
    });
    await When("mencentang latihan", () => page.getByRole("button", NOT_DONE).click());
    await Then("centangan dikembalikan dan muncul pesan belum tersimpan", async () => {
      await expect(page.getByRole("alert")).toContainText("Perubahan terakhir belum tersimpan.");
      await expect(page.getByRole("button", NOT_DONE)).toBeVisible();
    });
    await When("server normal lagi dan latihan dicentang ulang", async () => {
      await page.unroute("**/api/checks");
      await page.getByRole("button", NOT_DONE).click();
    });
    await Then("tersimpan dan pesannya hilang", async () => {
      await expect(page.getByRole("button", DONE)).toBeVisible();
      await expect(page.getByRole("alert")).toHaveCount(0);
    });
  });

  test("DATA-002 Koneksi terputus saat menyimpan", NEGATIVE, async ({ page }) => {
    await Given("Hari ini terbuka, lalu server tidak bisa dihubungi", async () => {
      await page.goto("/");
      await expect(page.getByRole("button", NOT_DONE)).toBeVisible();
      await page.route("**/api/**", (route) => route.abort());
    });
    await When("mencentang latihan", () => page.getByRole("button", NOT_DONE).click());
    await Then("centangan dikembalikan dan muncul pesan untuk cek koneksi", async () => {
      await expect(page.getByRole("alert").filter({ hasText: "Perubahan terakhir belum tersimpan." })).toContainText(
        "Nggak bisa menghubungi server. Cek koneksi lo.",
      );
      await expect(page.getByRole("button", NOT_DONE)).toBeVisible();
    });
  });

  test("DATA-003 Data gagal dimuat lalu dicoba lagi", NEGATIVE, async ({ page }) => {
    await Given("server gagal mengirim data", () =>
      page.route("**/api/workout", (route) => route.fulfill({ status: 500, body: "" })),
    );
    await When("membuka Hari ini", () => page.goto("/"));
    await Then('muncul pesan gagal dimuat dengan tombol "Coba lagi"', async () => {
      await expect(page.getByRole("alert")).toContainText("Data gagal dimuat.");
    });
    await When('server normal lagi dan "Coba lagi" ditekan', async () => {
      await page.unroute("**/api/workout");
      await page.getByRole("button", { name: "Coba lagi" }).click();
    });
    await Then("checklist tampil dan pesannya hilang", async () => {
      await expect(checklist(page)).toBeVisible();
      await expect(page.getByRole("alert")).toHaveCount(0);
    });
  });

  test("DATA-004 Mencentang cepat berturut-turut", EDGE, async ({ page, account, sql }) => {
    await Given("sedang di hari otot", () => page.goto("/?tanggal=2026-12-15"));
    await When("mencentang 12 gerakan satu per satu tanpa jeda", async () => {
      for (const round of [1, 2, 3]) {
        for (const name of ["Squat", "Push-up", "Glute bridge", "Plank"]) {
          await page
            .getByRole("group", { name: `Putaran ${round}` })
            .getByText(name)
            .click();
        }
      }
    });
    await Then("semuanya tersimpan", async () => {
      await expect(checklist(page)).toContainText("12/12");
      await expect.poll(() => sql`SELECT key FROM workout.checks WHERE user_id = ${account.id}`).toHaveLength(12);
      await page.reload();
      await expect(checklist(page)).toContainText("12/12");
    });
  });
});
