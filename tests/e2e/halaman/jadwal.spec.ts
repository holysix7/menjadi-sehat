import type { Page } from "@playwright/test";
import { andSaved, checklist, loginAs, menu } from "../support/actions";
import { expect, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const TUESDAY = "2026-12-15";
const THURSDAY = "2026-12-17";

const dayRow = (page: Page, name: string) => page.getByRole("button", { name: new RegExp(`^${name}`) });
const exerciseNames = (page: Page) => page.getByRole("textbox", { name: "Nama latihan" });

const changeType = (page: Page, day: string, type: string) =>
  andSaved(page, () =>
    page
      .getByRole("group", { name: `Jenis latihan ${day}` })
      .getByRole("button", { name: type })
      .click(),
  );

test.describe("Halaman Jadwal", () => {
  test.beforeEach(async ({ page, account }) => {
    await Given("sudah login dan sedang di Jadwal", async () => {
      await loginAs(page, account);
      await page.goto("/jadwal");
    });
  });

  test("JADWAL-001 Menampilkan jadwal seminggu dan daftar latihan", POSITIVE, async ({ page }) => {
    await Then("tampil 7 hari sesuai jadwal awal, dengan tanda di hari ini", async () => {
      const rows = page.getByRole("region", { name: "Jadwal mingguan" }).getByRole("listitem");
      await expect(rows).toContainText([
        "Lari-jalan, 30 menit",
        "Latihan otot, 3 putaran",
        "Lari-jalan, 30 menit",
        "Latihan otot, 3 putaran",
        "Istirahat",
        "Lari-jalan, 30 menit",
        "Latihan otot, 3 putaran",
      ]);
      await expect(rows.filter({ hasText: "hari ini" })).toContainText("Rabu");
    });
    await Then("tampil 4 latihan otot", async () => {
      await expect(exerciseNames(page)).toHaveCount(4);
      await expect(exerciseNames(page).first()).toHaveValue("Squat");
    });
  });

  test("JADWAL-002 Mengganti jenis latihan hari ini", POSITIVE, async ({ page }) => {
    await When("mengganti Rabu dari Kardio ke Otot", async () => {
      await dayRow(page, "Rabu").click();
      await changeType(page, "Rabu", "Otot");
    });
    await Then("checklist Hari ini berubah jadi latihan otot", async () => {
      await menu(page, "Hari ini").click();
      await expect(checklist(page).getByRole("heading")).toHaveText("Latihan otot");
      await expect(checklist(page)).toContainText("0/12");
    });
  });

  test("JADWAL-003 Mengubah nama kegiatan dan durasi kardio", POSITIVE, async ({ page }) => {
    await When('mengubah Rabu jadi "Bersepeda" selama 35 menit', async () => {
      await dayRow(page, "Rabu").click();
      await page.getByLabel("Nama kegiatan").fill("Bersepeda");
      await andSaved(page, () => page.getByLabel("Nama kegiatan").press("Enter"));
      await andSaved(page, () => page.getByRole("button", { name: "Tambah durasi" }).click());
    });
    await Then("perubahannya tersimpan dan dipakai di Hari ini", async () => {
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Sudah bersepeda 35 menit" })).toBeVisible();
    });
  });

  test("JADWAL-004 Mengubah jumlah putaran otot", POSITIVE, async ({ page }) => {
    await When("menambah putaran hari Kamis jadi 4", async () => {
      await dayRow(page, "Kamis").click();
      await andSaved(page, () => page.getByRole("button", { name: "Tambah putaran" }).click());
    });
    await Then("checklist Kamis punya 4 putaran", async () => {
      await page.goto(`/?tanggal=${THURSDAY}`);
      await expect(page.getByRole("group", { name: "Putaran 4" })).toBeVisible();
      await expect(checklist(page)).toContainText("0/16");
    });
  });

  test("JADWAL-005 Durasi di luar batas", EDGE, async ({ page }) => {
    const minutes = page.getByRole("textbox", { name: "durasi" });
    await Given("pengaturan hari Rabu terbuka", () => dayRow(page, "Rabu").click());
    await When("mengetik durasi 999", async () => {
      await minutes.fill("999");
      await andSaved(page, () => minutes.press("Enter"));
    });
    await Then("durasi jadi 300 dan tombol tambah mati", async () => {
      await expect(minutes).toHaveValue("300");
      await expect(page.getByRole("button", { name: "Tambah durasi" })).toBeDisabled();
    });
    await When("mengetik durasi 0", async () => {
      await minutes.fill("0");
      await andSaved(page, () => minutes.press("Enter"));
    });
    await Then("durasi jadi 1 dan tombol kurangi mati", async () => {
      await expect(minutes).toHaveValue("1");
      await expect(page.getByRole("button", { name: "Kurangi durasi" })).toBeDisabled();
    });
    await When("mengosongkan durasi", async () => {
      await minutes.fill("");
      await minutes.press("Enter");
    });
    await Then("durasi kembali ke nilai sebelumnya", () => expect(minutes).toHaveValue("1"));
  });

  test("JADWAL-006 Nama kegiatan dikosongkan", EDGE, async ({ page }) => {
    await When("menghapus nama kegiatan hari Rabu", async () => {
      await dayRow(page, "Rabu").click();
      await page.getByLabel("Nama kegiatan").fill("");
      await andSaved(page, () => page.getByLabel("Nama kegiatan").press("Enter"));
    });
    await Then('namanya jadi "Kardio"', () => expect(dayRow(page, "Rabu")).toContainText("Kardio, 30 menit"));
  });

  test("JADWAL-007 Perubahan jadwal tidak mengubah riwayat", EDGE, async ({ page, account, check }) => {
    await Given("latihan otot Selasa kemarin sudah selesai", async () => {
      await check(account, TUESDAY);
      await page.reload();
    });
    await When("mengganti Selasa jadi Istirahat dan menghapus Squat", async () => {
      await dayRow(page, "Selasa").click();
      await changeType(page, "Selasa", "Istirahat");
      await andSaved(page, () => page.getByRole("button", { name: "Hapus Squat" }).click());
    });
    await Then("Selasa kemarin tetap latihan otot 12/12, dan Selasa depan istirahat", async () => {
      await page.goto(`/?tanggal=${TUESDAY}`);
      await expect(checklist(page)).toContainText("12/12");
      await page.goto("/?tanggal=2026-12-22");
      await expect(checklist(page).getByRole("heading")).toHaveText("Istirahat");
    });
  });

  test("JADWAL-008 Menambah latihan otot", POSITIVE, async ({ page }) => {
    await When('menekan "Tambah latihan"', () =>
      andSaved(page, () => page.getByRole("button", { name: "Tambah latihan" }).click()),
    );
    await Then("muncul baris baru yang namanya langsung bisa diketik", () =>
      expect(exerciseNames(page).last()).toBeFocused(),
    );
    await When('mengetik "Lunges"', async () => {
      await page.keyboard.type("Lunges");
      await andSaved(page, () => page.keyboard.press("Enter"));
    });
    await Then("Lunges 10x muncul di tiap putaran hari otot", async () => {
      await page.goto(`/?tanggal=${THURSDAY}`);
      await expect(page.getByRole("checkbox", { name: "Lunges 10x" })).toHaveCount(3);
      await expect(checklist(page)).toContainText("0/15");
    });
  });

  test("JADWAL-009 Mengubah jumlah dan satuan latihan", POSITIVE, async ({ page }) => {
    await When("mengubah Squat jadi 11 detik", async () => {
      await andSaved(page, () => page.getByRole("button", { name: "Tambah jumlah Squat" }).click());
      await andSaved(page, () =>
        page.getByRole("group", { name: "Satuan Squat" }).getByRole("button", { name: "detik" }).click(),
      );
    });
    await Then('checklist hari otot menampilkan "Squat 11 detik"', async () => {
      await page.goto(`/?tanggal=${THURSDAY}`);
      await expect(page.getByRole("checkbox", { name: "Squat 11 detik" })).toHaveCount(3);
    });
  });

  test("JADWAL-010 Menghapus latihan", POSITIVE, async ({ page }) => {
    await When("menghapus Plank", () =>
      andSaved(page, () => page.getByRole("button", { name: "Hapus Plank" }).click()),
    );
    await Then("Plank hilang dari daftar dan dari checklist hari otot", async () => {
      await expect(exerciseNames(page)).toHaveCount(3);
      await page.goto(`/?tanggal=${THURSDAY}`);
      await expect(checklist(page)).toContainText("0/9");
      await expect(page.getByRole("checkbox", { name: /Plank/ })).toHaveCount(0);
    });
  });

  test("JADWAL-011 Semua latihan dihapus", EDGE, async ({ page }) => {
    await Given("hari ini diganti jadi Otot", async () => {
      await dayRow(page, "Rabu").click();
      await changeType(page, "Rabu", "Otot");
    });
    await When("menghapus keempat latihan", async () => {
      for (const name of ["Squat", "Push-up", "Glute bridge", "Plank"]) {
        await andSaved(page, () => page.getByRole("button", { name: `Hapus ${name}` }).click());
      }
    });
    await Then("hari otot tetap bisa diselesaikan dengan satu tombol", async () => {
      await page.goto("/");
      await andSaved(page, () => page.getByRole("button", { name: "Sudah latihan otot 3 putaran" }).click());
      await expect(page.getByRole("button", { name: "Selesai. Ketuk untuk batal" })).toBeVisible();
    });
  });

  test("JADWAL-012 Lebih dari 50 latihan", NEGATIVE, async ({ page, account, sql }) => {
    await Given("sudah ada 50 latihan", async () => {
      const exercises = Array.from({ length: 50 }, (_, i) => ({ id: `e${i}`, name: `L${i}`, amount: 10, unit: "x" }));
      await sql`UPDATE workout.plan_versions SET exercises = ${sql.json(exercises)} WHERE user_id = ${account.id}`;
      await page.reload();
      await expect(exerciseNames(page)).toHaveCount(50);
    });
    await When("menambah satu latihan lagi", () => page.getByRole("button", { name: "Tambah latihan" }).click());
    await Then('muncul pesan "Maksimal 50 latihan" dan daftarnya tetap 50', async () => {
      await expect(page.getByRole("alert")).toContainText("Maksimal 50 latihan");
      await expect(exerciseNames(page)).toHaveCount(50);
    });
  });

  test("JADWAL-013 Kardio dengan target jarak", POSITIVE, async ({ page }) => {
    await When("mengganti target Rabu dari Durasi ke Jarak 4,5 km", async () => {
      await dayRow(page, "Rabu").click();
      await andSaved(page, () =>
        page.getByRole("group", { name: "Target kardio Rabu" }).getByRole("button", { name: "Jarak" }).click(),
      );
      await page.getByRole("textbox", { name: "jarak" }).fill("4,5");
      await andSaved(page, () => page.getByRole("textbox", { name: "jarak" }).press("Enter"));
    });
    await Then("Hari ini memakai target 4,5 km dan bisa dicentang", async () => {
      await page.goto("/");
      await andSaved(page, () => page.getByRole("button", { name: "Sudah lari-jalan 4,5 km" }).click());
    });
    await Then("Riwayat mencatat 4,5 km kardio dan 1,5 poin, tanpa menambah menit", async () => {
      await page.goto("/riwayat");
      // Latihan selesai, menit kardio, km kardio, putaran otot, beruntun sekarang.
      await expect(page.getByRole("definition")).toHaveText(["1", "0", "4,5", "0", "1"]);
      await expect(page.getByText("1,5 poin. 1,5 poin lagi ke Mulai aktif.")).toBeVisible();
    });
  });

  test("JADWAL-014 Jarak di luar batas", EDGE, async ({ page }) => {
    const km = page.getByRole("textbox", { name: "jarak" });
    await Given("target hari Rabu memakai jarak", async () => {
      await dayRow(page, "Rabu").click();
      await andSaved(page, () => page.getByRole("button", { name: "Jarak" }).click());
      await expect(km).toHaveValue("3");
    });
    await When("mengetik jarak 500, lalu 0", async () => {
      await km.fill("500");
      await andSaved(page, () => km.press("Enter"));
      await expect(km).toHaveValue("100");
      await km.fill("0");
      await andSaved(page, () => km.press("Enter"));
    });
    await Then("jaraknya jadi 100, lalu 0,5, dan tombol kurangi mati", async () => {
      await expect(km).toHaveValue("0,5");
      await expect(page.getByRole("button", { name: "Kurangi jarak" })).toBeDisabled();
    });
    await When("menekan tombol tambah", () =>
      andSaved(page, () => page.getByRole("button", { name: "Tambah jarak" }).click()),
    );
    await Then("jaraknya naik 0,5 km", () => expect(km).toHaveValue("1"));
  });

  test("JADWAL-015 Jadwal lama yang belum punya target jarak", EDGE, async ({ page, account, sql }) => {
    await Given("jadwal tersimpan sebelum ada pilihan durasi atau jarak", async () => {
      await sql`
        UPDATE workout.plan_versions
        SET week = (SELECT jsonb_agg(day - 'cardioTarget' - 'km') FROM jsonb_array_elements(week) AS day)
        WHERE user_id = ${account.id}
      `;
      await page.reload();
    });
    await Then("tetap terbaca sebagai durasi 30 menit, dan bisa diganti ke jarak 3 km", async () => {
      await expect(dayRow(page, "Rabu")).toContainText("Lari-jalan, 30 menit");
      await dayRow(page, "Rabu").click();
      await andSaved(page, () => page.getByRole("button", { name: "Jarak" }).click());
      await expect(dayRow(page, "Rabu")).toContainText("Lari-jalan, 3 km");
    });
  });
});
