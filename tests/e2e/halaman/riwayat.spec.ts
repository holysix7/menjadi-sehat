import type { Page } from "@playwright/test";
import { loginAs } from "../support/actions";
import { expect, TODAY, test } from "../support/fixtures";
import { Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

/** Urutannya: latihan selesai, menit kardio, putaran otot, beruntun sekarang. */
const figures = (page: Page) => page.getByRole("region", { name: "Ringkasan bulan" }).getByRole("definition");
const calendar = (page: Page) => page.getByRole("region", { name: "Kalender" });

test.describe("Halaman Riwayat", () => {
  test("RIWAYAT-001 Ringkasan bulan", POSITIVE, async ({ page, account, completeWorkouts }) => {
    await Given("5 latihan terakhir selesai: 3 kardio dan 2 otot", async () => {
      await completeWorkouts(account, TODAY, 5);
      await loginAs(page, account);
    });
    await When("membuka Riwayat", () => page.goto("/riwayat"));
    await Then("tertulis 5 latihan selesai, 90 menit kardio, 6 putaran otot, dan 5 beruntun", () =>
      expect(figures(page)).toHaveText(["5", "90", "6", "5"]),
    );
  });

  test("RIWAYAT-002 Status tiap tanggal di kalender", POSITIVE, async ({ page, account, check }) => {
    await Given("hari ini selesai, dan kemarin baru satu gerakan", async () => {
      await check(account, TODAY);
      await check(account, "2026-12-15", ["squat:1"]);
      await loginAs(page, account);
    });
    await When("membuka Riwayat", () => page.goto("/riwayat"));
    await Then("kalender membedakan selesai, sebagian, terlewat, istirahat, dan belum dikerjakan", async () => {
      await expect(calendar(page).getByRole("link")).toHaveCount(31);
      for (const name of [
        "16 Desember, Lari-jalan, selesai",
        "15 Desember, Latihan otot, sebagian selesai",
        "14 Desember, Lari-jalan, terlewat",
        "11 Desember, Istirahat, istirahat",
        "17 Desember, Latihan otot, belum dikerjakan",
      ]) {
        await expect(calendar(page).getByRole("link", { name, exact: true })).toBeVisible();
      }
    });
  });

  test("RIWAYAT-003 Pindah bulan", POSITIVE, async ({ page, account, check }) => {
    await Given("ada satu kardio selesai di 30 November", async () => {
      await check(account, "2026-11-30");
      await loginAs(page, account);
      await page.goto("/riwayat");
    });
    await Then("di bulan ini tombol Bulan berikutnya mati", async () => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Desember 2026");
      await expect(page.getByRole("button", { name: "Bulan berikutnya" })).toBeDisabled();
    });
    await When("menekan Bulan sebelumnya", () => page.getByRole("link", { name: "Bulan sebelumnya" }).click());
    await Then("tampil November 2026 dengan 1 latihan selesai", async () => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("November 2026");
      await expect(figures(page).first()).toHaveText("1");
    });
    await When("menekan Bulan berikutnya", () => page.getByRole("link", { name: "Bulan berikutnya" }).click());
    await Then("kembali ke Desember 2026", () =>
      expect(page.getByRole("heading", { level: 1 })).toHaveText("Desember 2026"),
    );
  });

  test("RIWAYAT-004 Membuka satu tanggal dari kalender", POSITIVE, async ({ page, account }) => {
    await Given("sedang di Riwayat", async () => {
      await loginAs(page, account);
      await page.goto("/riwayat");
    });
    await When("mengetuk tanggal 8", () =>
      calendar(page)
        .getByRole("link", { name: /^8 Desember/ })
        .click(),
    );
    await Then("checklist tanggal itu terbuka", async () => {
      await expect(page).toHaveURL("/?tanggal=2026-12-08");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Selasa, 8 Desember");
    });
  });

  test("RIWAYAT-005 Bulan di alamat tidak valid", NEGATIVE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka bulan ke-13", () => page.goto("/riwayat?bulan=2026-13"));
    await Then("yang tampil adalah bulan ini", () =>
      expect(page.getByRole("heading", { level: 1 })).toHaveText("Desember 2026"),
    );
  });
});
