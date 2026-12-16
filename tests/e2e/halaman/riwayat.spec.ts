import type { Page } from "@playwright/test";
import { loginAs, swipe } from "../support/actions";
import { expect, TODAY, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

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
    await When("menekan Bulan sebelumnya", () => page.getByRole("link", { name: "Bulan sebelumnya" }).click());
    await Then("tampil November 2026 dengan 1 latihan selesai", async () => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("November 2026");
      await expect(figures(page).first()).toHaveText("1");
    });
    await When("menekan Bulan berikutnya dua kali", async () => {
      await page.getByRole("link", { name: "Bulan berikutnya" }).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Desember 2026");
      await page.getByRole("link", { name: "Bulan berikutnya" }).click();
    });
    await Then("tampil jadwal Januari 2027, dan tombol Bulan berikutnya mati", async () => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Januari 2027");
      const name = "1 Januari, Istirahat, istirahat";
      await expect(calendar(page).getByRole("link", { name, exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Bulan berikutnya" })).toBeDisabled();
    });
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

  test("RIWAYAT-006 Menggeser kalender dengan jari", POSITIVE, async ({ page, account }) => {
    const title = calendar(page).getByRole("heading");
    await Given("sedang di Riwayat bulan Desember", async () => {
      await loginAs(page, account);
      await page.goto("/riwayat");
      await expect(title).toHaveText("Desember 2026");
    });
    await When("menggeser kalender ke kanan", () => swipe(page, calendar(page), { x: 150 }));
    await Then("tampil November 2026, dan tidak ada tanggal yang ikut terbuka", async () => {
      await expect(title).toHaveText("November 2026");
      await expect(page).toHaveURL("/riwayat?bulan=2026-11");
    });
    await When("menggeser ke kiri dua kali", async () => {
      await swipe(page, calendar(page), { x: -150 });
      await expect(title).toHaveText("Desember 2026");
      await swipe(page, calendar(page), { x: -150 });
    });
    await Then("tampil Januari 2027", () => expect(title).toHaveText("Januari 2027"));
  });

  test("RIWAYAT-007 Geseran yang tidak memindah bulan", EDGE, async ({ page, account }) => {
    const title = calendar(page).getByRole("heading");
    await Given("sedang di Riwayat bulan depan", async () => {
      await loginAs(page, account);
      await page.goto("/riwayat?bulan=2027-01");
      await expect(title).toHaveText("Januari 2027");
    });
    await When("menggeser ke kiri, menggeser sedikit ke kanan, dan menggulir halaman", async () => {
      await swipe(page, calendar(page), { x: -150 });
      await swipe(page, calendar(page), { x: 40 });
      await swipe(page, calendar(page), { x: 20, y: 200 });
    });
    await Then("tetap di Januari 2027, dan kalendernya kembali ke tempat semula", async () => {
      await expect(page).toHaveURL("/riwayat?bulan=2027-01");
      await expect(title).toHaveText("Januari 2027");
      const transform = await title.evaluate((element) => element.parentElement?.style.transform);
      expect(transform).toBe("");
    });
  });

  test("RIWAYAT-008 Bulan terlalu jauh di alamat", NEGATIVE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka dua bulan ke depan lewat alamat", () => page.goto("/riwayat?bulan=2027-02"));
    await Then("yang tampil adalah bulan ini", () =>
      expect(page.getByRole("heading", { level: 1 })).toHaveText("Desember 2026"),
    );
  });

  test("RIWAYAT-009 Lencana", POSITIVE, async ({ page, account, completeWorkouts }) => {
    const badges = page.getByRole("region", { name: "Lencana" });
    await Given("satu minggu penuh selesai sebulan lalu, lalu berhenti", async () => {
      await completeWorkouts(account, "2026-11-15", 6);
      await loginAs(page, account);
    });
    await When("membuka Riwayat", () => page.goto("/riwayat"));
    await Then("lencana yang sudah didapat tetap ada walaupun latihannya sudah lama", async () => {
      await expect(badges).toContainText("2 dari 12");
      for (const name of ["Latihan pertama", "1 minggu penuh"]) {
        await expect(badges.getByRole("listitem").filter({ hasText: name })).toContainText("Sudah didapat");
      }
    });
    await Then("yang belum didapat menampilkan sudah sampai mana", async () => {
      await expect(badges.getByRole("listitem").filter({ hasText: "10 latihan" })).toContainText("6 dari 10");
      await expect(badges.getByRole("listitem").filter({ hasText: "600 menit kardio" })).toContainText("90 dari 600");
    });
  });
});
