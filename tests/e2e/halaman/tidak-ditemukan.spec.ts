import { loginAs } from "../support/actions";
import { expect, test } from "../support/fixtures";
import { Given, NEGATIVE, Then, When } from "../support/scenario";

test.describe("Halaman tidak ditemukan", () => {
  test("404-001 Membuka alamat yang tidak ada", NEGATIVE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka alamat yang salah ketik", async () => {
      expect((await page.goto("/riwayatt"))?.status()).toBe(404);
    });
    await Then('tampil "Halaman ini nggak ada", dan tombolnya membuka Hari ini', async () => {
      await expect(page.getByRole("heading")).toHaveText("Halaman ini nggak ada");
      await page.getByRole("link", { name: "Ke hari ini" }).click();
      await expect(page).toHaveURL("/");
    });
  });
});
