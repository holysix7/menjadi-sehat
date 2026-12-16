import { loginAs } from "../support/actions";
import { expect, test } from "../support/fixtures";
import { EDGE, Given, POSITIVE, Then, When } from "../support/scenario";

test.describe("Proses tampilan", () => {
  test("TAMPILAN-001 Terang dan malam mengikuti jam", EDGE, async ({ page, account }) => {
    await Given("pilihan tampilan masih Otomatis", () => loginAs(page, account));
    await Then("terang dari pukul 05.00 sampai 17.59, malam di luar itu", async () => {
      for (const [time, theme] of [
        ["04:59", "malam"],
        ["05:00", "terang"],
        ["17:59", "terang"],
        ["18:00", "malam"],
      ]) {
        await page.clock.setFixedTime(`2026-12-16T${time}:00+07:00`);
        await page.goto("/");
        await expect(page.locator("html"), `pukul ${time}`).toHaveAttribute("data-theme", theme);
      }
    });
  });

  test("TAMPILAN-002 Memilih tampilan sendiri", POSITIVE, async ({ page, account }) => {
    await Given("aplikasi terbuka di siang hari", async () => {
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menekan tombol tampilan sampai Malam", async () => {
      await page.getByRole("button", { name: "Ganti ke Terang" }).click();
      await page.getByRole("button", { name: "Ganti ke Malam" }).click();
    });
    await Then("tampilan malam dipakai dan tetap malam setelah dimuat ulang", async () => {
      await expect(page.locator("html")).toHaveAttribute("data-theme", "malam");
      await page.reload();
      await expect(page.getByRole("button", { name: "Tampilan: Malam" })).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "malam");
    });
  });

  for (const [id, device, width, height] of [
    ["TAMPILAN-003", "HP kecil", 320, 640],
    ["TAMPILAN-004", "tablet", 768, 1024],
    ["TAMPILAN-005", "laptop", 1280, 800],
  ] as const) {
    test(`${id} Semua halaman muat di layar ${device}`, EDGE, async ({ page, account }) => {
      await Given(`lebar layar ${width} piksel`, async () => {
        await page.setViewportSize({ width, height });
        await loginAs(page, account);
      });
      await Then("tidak ada halaman yang bisa digeser ke samping, dan menu utama terlihat", async () => {
        for (const path of ["/", "/?tanggal=2026-12-15", "/jadwal", "/riwayat", "/profil"]) {
          await page.goto(path);
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          await expect(page.getByRole("navigation", { name: "Menu utama" })).toBeInViewport({ ratio: 1 });
          // Dibandingkan dengan lebar layar asli, karena innerWidth di HP ikut melebar kalau isinya kepanjangan.
          const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
          expect(contentWidth, path).toBeLessThanOrEqual(width);
        }
      });
    });
  }
});
