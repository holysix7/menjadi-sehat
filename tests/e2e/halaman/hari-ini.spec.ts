import { andSaved, checklist, loginAs, menu, weekSummary } from "../support/actions";
import { expect, TODAY, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const TUESDAY = "2026-12-15";

test.describe("Halaman Hari ini", () => {
  test("HARI-001 Menampilkan latihan sesuai jadwal", POSITIVE, async ({ page, account }) => {
    await Given("sudah login di hari Rabu", () => loginAs(page, account));
    await When("membuka Hari ini", () => page.goto("/"));
    await Then("tampil tanggal hari ini, Lari-jalan 30 menit, dan 0 dari 6 latihan selesai", async () => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Rabu, 16 Desember");
      await expect(checklist(page).getByRole("heading")).toHaveText("Lari-jalan");
      await expect(checklist(page)).toContainText("30 menit");
      await expect(weekSummary(page)).toContainText("0 dari 6 latihan selesai");
    });
  });

  test("HARI-002 Mencentang kardio", POSITIVE, async ({ page, account }) => {
    await Given("sedang di Hari ini", async () => {
      await loginAs(page, account);
      await page.goto("/");
    });
    await When('menekan "Sudah lari-jalan 30 menit"', () =>
      andSaved(page, () => page.getByRole("button", { name: "Sudah lari-jalan 30 menit" }).click()),
    );
    await Then("hari ini selesai, dan tetap selesai setelah halaman dimuat ulang", async () => {
      await page.reload();
      await expect(page.getByRole("button", { name: "Selesai. Ketuk untuk batal" })).toBeVisible();
      await expect(weekSummary(page)).toContainText("1 dari 6 latihan selesai");
      await expect(page.getByRole("link", { name: "Rabu 16 Desember, Lari-jalan, selesai" })).toBeVisible();
    });
  });

  test("HARI-003 Membatalkan centangan", POSITIVE, async ({ page, account, check }) => {
    await Given("latihan hari ini sudah dicentang", async () => {
      await check(account, TODAY);
      await loginAs(page, account);
      await page.goto("/");
    });
    await When('menekan "Selesai. Ketuk untuk batal"', () =>
      andSaved(page, () => page.getByRole("button", { name: "Selesai. Ketuk untuk batal" }).click()),
    );
    await Then("latihan kembali belum selesai, juga setelah dimuat ulang", async () => {
      await page.reload();
      await expect(page.getByRole("button", { name: "Sudah lari-jalan 30 menit" })).toBeVisible();
      await expect(weekSummary(page)).toContainText("0 dari 6 latihan selesai");
    });
  });

  test("HARI-004 Mencentang satu gerakan otot", POSITIVE, async ({ page, account }) => {
    await Given("sedang di hari otot (Selasa kemarin)", async () => {
      await loginAs(page, account);
      await page.goto(`/?tanggal=${TUESDAY}`);
    });
    await When("mencentang Squat di Putaran 1", () =>
      andSaved(page, () => page.getByRole("group", { name: "Putaran 1" }).getByText("Squat").click()),
    );
    await Then("hitungannya 1/12 dan hari itu sebagian selesai, tanpa ikut mencentang putaran lain", async () => {
      await expect(checklist(page)).toContainText("1/12");
      await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(1);
      await expect(page.getByRole("link", { name: /^Selasa 15 Desember, .*sebagian selesai$/ })).toBeVisible();
      await expect(weekSummary(page)).toContainText("0 dari 6 latihan selesai");
    });
  });

  test("HARI-005 Centang semua gerakan otot", POSITIVE, async ({ page, account }) => {
    await Given("baru Squat Putaran 1 yang dicentang di hari otot", async () => {
      await loginAs(page, account);
      await page.goto(`/?tanggal=${TUESDAY}`);
      await andSaved(page, () => page.getByRole("group", { name: "Putaran 1" }).getByText("Squat").click());
    });
    await When('menekan "Centang semua"', () =>
      andSaved(page, () => page.getByRole("button", { name: "Centang semua" }).click()),
    );
    await Then("semua gerakan tercentang (12/12) dan hari itu selesai", async () => {
      await page.reload();
      await expect(checklist(page)).toContainText("12/12");
      await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(12);
      await expect(weekSummary(page)).toContainText("1 dari 6 latihan selesai");
    });
  });

  test("HARI-006 Mengisi latihan hari yang sudah lewat", POSITIVE, async ({ page, account }) => {
    await Given("sedang di Hari ini", async () => {
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("mengetuk hari Senin lalu mencentang latihannya", async () => {
      await page.getByRole("link", { name: /^Senin 14 Desember/ }).click();
      await andSaved(page, () => page.getByRole("button", { name: "Sudah lari-jalan 30 menit" }).click());
    });
    await Then('tanggal 14 selesai dengan keterangan "Sudah lewat", sedangkan hari ini tetap belum', async () => {
      await expect(page.getByText("Sudah lewat")).toBeVisible();
      await expect(page.getByRole("link", { name: "Senin 14 Desember, Lari-jalan, selesai" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Rabu 16 Desember, Lari-jalan, belum dikerjakan" })).toBeVisible();
    });
  });

  test("HARI-007 Hari yang belum tiba tidak bisa dicentang", NEGATIVE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka Kamis besok", () => page.goto("/?tanggal=2026-12-17"));
    await Then("semua centangan terkunci dan tidak ada tombol selesai", async () => {
      await expect(page.getByText("Bisa dicentang pas harinya tiba.")).toBeVisible();
      await expect(page.getByRole("checkbox", { disabled: true })).toHaveCount(12);
      await expect(checklist(page).getByRole("button")).toHaveCount(0);
    });
  });

  test("HARI-008 Hari istirahat", EDGE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka hari Jumat", () => page.goto("/?tanggal=2026-12-11"));
    await Then("tampil keterangan istirahat tanpa tombol apa pun", async () => {
      await expect(checklist(page)).toContainText("Nggak ada latihan. Biarkan badan pulih.");
      await expect(checklist(page).getByRole("button")).toHaveCount(0);
    });
  });

  test("HARI-009 Pindah minggu lalu kembali ke hari ini", POSITIVE, async ({ page, account }) => {
    await Given("sedang di Hari ini", async () => {
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menekan Minggu sebelumnya", () => page.getByRole("link", { name: "Minggu sebelumnya" }).click());
    await Then("tampil hari yang sama seminggu sebelumnya", () =>
      expect(page.getByRole("heading", { level: 1 })).toHaveText("Rabu, 9 Desember"),
    );
    await When('menekan "Ke hari ini"', () => page.getByRole("link", { name: "Ke hari ini" }).click());
    await Then("kembali ke tanggal hari ini", () =>
      expect(page.getByRole("heading", { level: 1 })).toHaveText("Rabu, 16 Desember"),
    );
  });

  test("HARI-010 Hari terlewat hanya dihitung sejak aplikasi dipakai", EDGE, async ({ page, createAccount }) => {
    await Given("akun mulai dipakai Selasa, 15 Desember dan belum pernah mencentang", async () => {
      await loginAs(page, await createAccount({ startedOn: TUESDAY }));
    });
    await When("membuka Hari ini", () => page.goto("/"));
    await Then("Selasa terlewat, sedangkan Senin dan Rabu hanya belum dikerjakan", async () => {
      await expect(page.getByRole("link", { name: "Senin 14 Desember, Lari-jalan, belum dikerjakan" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Selasa 15 Desember, Latihan otot, terlewat" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Rabu 16 Desember, Lari-jalan, belum dikerjakan" })).toBeVisible();
    });
  });

  test("HARI-011 Hitungan beruntun melewati hari istirahat", EDGE, async ({ page, account, completeWorkouts }) => {
    await Given("6 latihan terakhir selesai, dan di antaranya ada Jumat istirahat", async () => {
      await completeWorkouts(account, TODAY, 6);
      await loginAs(page, account);
    });
    await When("membuka Hari ini", () => page.goto("/"));
    await Then("tertulis 6x beruntun", () => expect(weekSummary(page)).toContainText("6x beruntun"));
  });

  test("HARI-012 Tanggal di alamat tidak valid", NEGATIVE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka tanggal yang tidak ada, yaitu 31 Februari", () => page.goto("/?tanggal=2026-02-31"));
    await Then("yang tampil adalah hari ini", () =>
      expect(page.getByRole("heading", { level: 1 })).toHaveText("Rabu, 16 Desember"),
    );
  });

  test("HARI-013 Hari berganti saat aplikasi masih terbuka", EDGE, async ({ page, account }) => {
    await Given("aplikasi terbuka hari Rabu pukul 23.59", async () => {
      await page.clock.setFixedTime("2026-12-16T23:59:00+07:00");
      await loginAs(page, account);
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Rabu, 16 Desember");
    });
    await When("aplikasi dibuka lagi lewat tengah malam", async () => {
      await page.clock.setFixedTime("2026-12-17T00:01:00+07:00");
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    });
    await Then("otomatis pindah ke Kamis dengan latihan otot", async () => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kamis, 17 Desember");
      await expect(checklist(page).getByRole("heading")).toHaveText("Latihan otot");
    });
  });

  test("HARI-014 Membuka halaman lain lewat menu", POSITIVE, async ({ page, account }) => {
    await Given("sedang di Hari ini", async () => {
      await loginAs(page, account);
      await page.goto("/");
    });
    await Then("menu Jadwal, Riwayat, Profil, dan Hari ini membuka halamannya masing-masing", async () => {
      for (const [name, url] of [
        ["Jadwal", "/jadwal"],
        ["Riwayat", "/riwayat"],
        ["Profil", "/profil"],
        ["Hari ini", "/"],
      ]) {
        await menu(page, name).click();
        await expect(page).toHaveURL(url);
        await expect(page).toHaveTitle(`${name} | Menjadi Sehat`);
      }
    });
  });
});
