import type { Page } from "@playwright/test";
import { LEVELS } from "@/lib/fitness";
import { andSaved, loginAs } from "../support/actions";
import { expect, TODAY, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const YESTERDAY = "2026-12-15";

const levelCard = (page: Page, title = "Level sekarang") => page.getByRole("region", { name: title });
const levelName = (page: Page, title?: string) => levelCard(page, title).getByRole("heading");
const figure = (page: Page) => levelCard(page).locator("svg[data-level]");

/** Jumlah animasi CSS yang sedang berjalan di figur level. */
const runningAnimations = (page: Page) =>
  figure(page).evaluate(
    (svg) =>
      svg.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.playState === "running").length,
  );

test.describe("Proses hitung level kebugaran", () => {
  test("LEVEL-001 Akun baru mulai dari level 1", POSITIVE, async ({ page, account }) => {
    await Given("belum pernah latihan", () => loginAs(page, account));
    await When("membuka Hari ini lalu mengetuk lencana level", async () => {
      await page.goto("/");
      await page.getByRole("link", { name: "Level 1 Pemanasan" }).click();
    });
    await Then("Riwayat terbuka dengan level Pemanasan, 0 poin, dan 3 poin lagi ke Mulai aktif", async () => {
      await expect(page).toHaveURL("/riwayat");
      await expect(levelName(page)).toHaveText("Pemanasan");
      await expect(levelCard(page)).toContainText("0 poin. 3 poin lagi ke Mulai aktif.");
    });
  });

  for (const { number, name, minPoints } of LEVELS.slice(1)) {
    const id = `LEVEL-00${number}`;
    test(`${id} Naik ke level ${number}, ${name}`, POSITIVE, async ({ page, account, completeWorkouts }) => {
      await Given(`${minPoints - 1} latihan terakhir selesai (${minPoints - 1} poin)`, async () => {
        await completeWorkouts(account, TODAY, minPoints - 1);
        await loginAs(page, account);
        await page.goto("/riwayat");
        await expect(levelName(page)).toHaveText(LEVELS[number - 2].name);
      });
      await When("satu latihan lagi selesai", async () => {
        await completeWorkouts(account, TODAY, minPoints);
        await page.reload();
      });
      await Then(`level jadi ${name} dengan animasinya sendiri`, async () => {
        await expect(levelName(page)).toHaveText(name);
        await expect(figure(page)).toHaveAttribute("data-level", String(number));
        expect(await runningAnimations(page)).toBeGreaterThan(0);
      });
    });
  }

  test("LEVEL-006 Level naik begitu latihan dicentang", POSITIVE, async ({ page, account, completeWorkouts }) => {
    await Given("sudah punya 2 poin dan sedang di Hari ini", async () => {
      await completeWorkouts(account, YESTERDAY, 2);
      await loginAs(page, account);
      await page.goto("/");
      await expect(page.getByRole("link", { name: "Level 1 Pemanasan" })).toBeVisible();
    });
    await When("mencentang latihan hari ini", () =>
      andSaved(page, () => page.getByRole("button", { name: "Sudah lari-jalan 30 menit" }).click()),
    );
    await Then("lencana langsung jadi level 2 tanpa memuat ulang", () =>
      expect(page.getByRole("link", { name: "Level 2 Mulai aktif" })).toBeVisible(),
    );
  });

  test("LEVEL-007 Latihan sebagian dihitung sebagian", EDGE, async ({ page, account, check }) => {
    await Given("kemarin menyelesaikan 6 dari 12 gerakan otot", async () => {
      await check(account, YESTERDAY, ["squat:1", "push-up:1", "glute-bridge:1", "plank:1", "squat:2", "push-up:2"]);
      await loginAs(page, account);
    });
    await When("membuka Riwayat", () => page.goto("/riwayat"));
    await Then("poinnya 0,5", () => expect(levelCard(page)).toContainText("0,5 poin. 2,5 poin lagi ke Mulai aktif."));
  });

  test("LEVEL-008 Level turun setelah berhenti latihan", EDGE, async ({ page, account, completeWorkouts }) => {
    await Given("latihan penuh sampai 30 November, lalu berhenti", async () => {
      await completeWorkouts(account, "2026-11-30", 24);
      await loginAs(page, account);
    });
    await When("membuka Riwayat di 16 Desember", () => page.goto("/riwayat"));
    await Then("level sekarang turun ke Rutin (10 poin)", async () => {
      await expect(levelName(page)).toHaveText("Rutin");
      await expect(levelCard(page)).toContainText("10 poin.");
    });
    await When("membuka bulan November", () => page.getByRole("link", { name: "Bulan sebelumnya" }).click());
    await Then("level di akhir November tetap tercatat Prima", () =>
      expect(levelName(page, "Level di akhir November")).toHaveText("Prima"),
    );
  });

  test("LEVEL-009 Melihat syarat dan animasi level lain", POSITIVE, async ({ page, account }) => {
    await Given("sedang di Riwayat dengan level 1", async () => {
      await loginAs(page, account);
      await page.goto("/riwayat");
    });
    await When("mengetuk level 5", () => page.getByRole("button", { name: /^Level 5/ }).click());
    await Then("tampil Prima dengan animasinya dan syarat 20 poin", async () => {
      await expect(levelName(page)).toHaveText("Prima");
      await expect(levelCard(page)).toContainText("Butuh 20 poin.");
      await expect(figure(page)).toHaveAttribute("data-level", "5");
    });
    await When("mengetuk level 1", () => page.getByRole("button", { name: /^Level 1/ }).click());
    await Then("kembali ke level sendiri", () => expect(levelName(page)).toHaveText("Pemanasan"));
  });

  test("LEVEL-010 Animasi dimatikan di pengaturan perangkat", EDGE, async ({ page, account }) => {
    await Given("perangkat memakai mode kurangi gerakan", async () => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await loginAs(page, account);
    });
    await When("membuka Riwayat", () => page.goto("/riwayat"));
    await Then("figur level tetap tampil tapi diam", async () => {
      await expect(figure(page)).toBeVisible();
      expect(await runningAnimations(page)).toBe(0);
    });
  });

  test("LEVEL-011 Membagikan level", POSITIVE, async ({ page, account, completeWorkouts }) => {
    await Given("level 4 Bugar, di HP yang punya menu share", async () => {
      await page.addInitScript(() => {
        navigator.canShare = () => true;
        navigator.share = async (data) => {
          const { name, type } = data?.files?.[0] ?? {};
          document.title = `${name} ${type}`;
        };
      });
      await completeWorkouts(account, TODAY, 14);
      await loginAs(page, account);
      await page.goto("/riwayat");
    });
    const dialog = page.getByRole("dialog", { name: "Bagikan level" });
    await When('menekan "Bagikan level"', () => page.getByRole("button", { name: "Bagikan level" }).click());
    await Then("gambar kartu levelnya tampil dulu, ukuran 1080x1350", async () => {
      const image = dialog.getByRole("img", { name: "Level 4 dari 5, Bugar" });
      await expect(image).toBeVisible();
      const size = await image.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
      expect(size).toEqual([1080, 1350]);
    });
    await When('menekan "Bagikan"', () => dialog.getByRole("button", { name: "Bagikan" }).click());
    await Then("gambar PNG dikirim ke menu share dan dialognya tertutup", async () => {
      await expect(page).toHaveTitle(`level-4-${TODAY}.png image/png`);
      await expect(dialog).toBeHidden();
    });
  });

  test("LEVEL-012 Browser tanpa menu share", EDGE, async ({ page, account }) => {
    await Given("browser tidak punya menu share, misalnya lewat http", async () => {
      await page.addInitScript(() => Object.defineProperty(navigator, "canShare", { value: undefined }));
      await loginAs(page, account);
      await page.goto("/riwayat");
    });
    await When('menekan "Bagikan level"', () => page.getByRole("button", { name: "Bagikan level" }).click());
    await Then('yang tersedia hanya "Simpan gambar", dan gambarnya terunduh', async () => {
      const dialog = page.getByRole("dialog", { name: "Bagikan level" });
      const download = page.waitForEvent("download");
      await dialog.getByRole("link", { name: "Simpan gambar" }).click();
      expect((await download).suggestedFilename()).toBe(`level-1-${TODAY}.png`);
      await expect(dialog.getByRole("button", { name: "Bagikan" })).toHaveCount(0);
    });
  });

  test("LEVEL-013 Menu share ditutup atau gagal", NEGATIVE, async ({ page, account }) => {
    await Given("menu share ditutup tanpa memilih, lalu gagal di percobaan berikutnya", async () => {
      await page.addInitScript(() => {
        const errors = ["AbortError", "NotAllowedError"];
        navigator.canShare = () => true;
        navigator.share = () => Promise.reject(new DOMException("", errors.shift()));
      });
      await loginAs(page, account);
      await page.goto("/riwayat");
      await page.getByRole("button", { name: "Bagikan level" }).click();
    });
    const share = page.getByRole("dialog").getByRole("button", { name: "Bagikan" });
    await Then("saat ditutup, tidak ada pesan error", async () => {
      await share.click();
      await expect(page.getByRole("alert")).toHaveCount(0);
    });
    await Then("saat gagal, muncul saran untuk menyimpan gambarnya", async () => {
      await share.click();
      await expect(page.getByRole("alert")).toContainText("Simpan gambarnya lalu bagikan manual.");
    });
  });
});
