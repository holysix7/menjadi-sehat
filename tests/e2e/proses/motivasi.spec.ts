import type { Page } from "@playwright/test";
import type { Sql } from "postgres";
import { andSaved, loginAs } from "../support/actions";
import { expect, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const YESTERDAY = "2026-12-15";

const celebration = (page: Page) => page.getByRole("dialog", { name: "Latihan selesai" });
const challenge = (page: Page) => page.getByRole("region", { name: "Tantangan minggu ini" });
const finishCardio = (page: Page) =>
  andSaved(page, () => page.getByRole("button", { name: "Sudah lari-jalan 30 menit" }).click());

/**
 * Peserta tantangan adalah semua akun yang aktif, jadi tiap skenario tantangan memakai tahun sendiri.
 * Sisa tes sebelumnya di tahun itu dihapus, supaya skenarionya bisa diulang.
 */
const clearYear = (sql: Sql, year: number) => sql`DELETE FROM workout.checks WHERE extract(year FROM date) = ${year}`;

test.describe("Proses motivasi", () => {
  test("MOTIVASI-001 Mendapat lencana baru", POSITIVE, async ({ page, account }) => {
    await Given("belum pernah latihan", async () => {
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menyelesaikan latihan hari ini", () => finishCardio(page));
    await Then('muncul dialog dengan "Lencana baru: Latihan pertama"', async () => {
      await expect(celebration(page)).toContainText("Latihan selesai!");
      await expect(celebration(page)).toContainText("Lencana baru: Latihan pertama");
    });
    await When('menekan "Lihat lencana"', () => page.getByRole("link", { name: "Lihat lencana" }).click());
    await Then("Riwayat terbuka langsung di bagian Lencana", async () => {
      await expect(page).toHaveURL("/riwayat#lencana");
      const badges = page.getByRole("region", { name: "Lencana" });
      await expect(badges.getByRole("heading")).toBeInViewport();
      await expect(badges).toContainText("1 dari 12");
    });
  });

  test("MOTIVASI-002 Naik level", POSITIVE, async ({ page, account, completeWorkouts }) => {
    await Given("dua latihan terakhir selesai, jadi kurang satu poin ke level 2", async () => {
      await completeWorkouts(account, YESTERDAY, 2);
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menyelesaikan latihan hari ini", () => finishCardio(page));
    await Then("dialognya menyebut level baru, dan bisa ditutup", async () => {
      await expect(celebration(page)).toContainText("Naik ke level 2, Mulai aktif");
      await expect(celebration(page)).not.toContainText("Lencana baru");
      await celebration(page).getByRole("button", { name: "Tutup" }).click();
      await expect(celebration(page)).toHaveCount(0);
    });
  });

  test("MOTIVASI-003 Latihan biasa", POSITIVE, async ({ page, account, check }) => {
    await Given("kemarin sudah latihan, dan hari ini tidak ada lencana atau level baru", async () => {
      await check(account, YESTERDAY);
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menyelesaikan latihan hari ini", () => finishCardio(page));
    await Then("dialog tetap muncul dengan nama latihan, durasi, dan hitungan beruntun", async () => {
      await expect(celebration(page)).toContainText("Latihan selesai!");
      await expect(celebration(page)).toContainText("Lari-jalan");
      await expect(celebration(page)).toContainText("30 menit, 2x beruntun");
      await expect(celebration(page).getByRole("listitem")).toHaveCount(0);
    });
    await When("menekan tombol kembali atau Esc", () => page.keyboard.press("Escape"));
    await Then("dialognya tertutup", () => expect(celebration(page)).toHaveCount(0));
  });

  test("MOTIVASI-004 Kapan perayaan tidak muncul", NEGATIVE, async ({ page, account }) => {
    await Given("sedang di hari otot (Selasa kemarin)", async () => {
      await loginAs(page, account);
      await page.goto(`/?tanggal=${YESTERDAY}`);
    });
    await When("baru mencentang satu gerakan", () =>
      andSaved(page, () => page.getByRole("group", { name: "Putaran 1" }).getByText("Squat").click()),
    );
    await Then("belum dirayakan", () => expect(celebration(page)).toHaveCount(0));
    await When("semua gerakan dicentang tapi gagal tersimpan", async () => {
      await page.route("**/api/checks", (route) => route.fulfill({ status: 500, body: "" }));
      await page.getByRole("button", { name: "Centang semua" }).click();
      await expect(page.getByRole("alert")).toContainText("Perubahan terakhir belum tersimpan.");
    });
    await Then("tidak dirayakan", () => expect(celebration(page)).toHaveCount(0));
    await When("dicentang lagi dan tersimpan, dialognya ditutup, lalu latihannya dibatalkan", async () => {
      await page.unroute("**/api/checks");
      await andSaved(page, () => page.getByRole("button", { name: "Centang semua" }).click());
      await celebration(page).getByRole("button", { name: "Tutup" }).click();
      await andSaved(page, () => page.getByRole("button", { name: "Selesai. Ketuk untuk batal" }).click());
    });
    await Then("pembatalan tidak dirayakan", () => expect(celebration(page)).toHaveCount(0));
  });

  test("MOTIVASI-005 Tantangan bareng", POSITIVE, async ({ page, createAccount, completeWorkouts, sql }) => {
    await Given("Rabu, 12 Maret 2031, Ani sudah menyelesaikan 3 latihan minggu itu dan Budi 2", async () => {
      await clearYear(sql, 2031);
      const budi = await createAccount({ name: "Budi", startedOn: "2031-03-01" });
      const ani = await createAccount({ name: "Ani", startedOn: "2031-03-01" });
      await completeWorkouts(budi, "2031-03-11", 2);
      await completeWorkouts(ani, "2031-03-12", 3);
      await page.clock.setFixedTime("2031-03-12T10:00:00+07:00");
      await loginAs(page, budi);
    });
    await When("Budi membuka Hari ini", () => page.goto("/"));
    await Then("tertulis 5 dari 10 latihan, dengan jumlah masing-masing", async () => {
      await expect(challenge(page)).toContainText("Tantangan bareng minggu ini");
      await expect(challenge(page)).toContainText("5 dari 10 latihan");
      await expect(challenge(page).getByRole("listitem")).toHaveText(["Lo2 latihan", "Ani3 latihan"]);
    });
    await When("Budi menyelesaikan latihan hari ini", () => finishCardio(page));
    await Then("tantangannya langsung jadi 6 dari 10", () =>
      expect(challenge(page)).toContainText("6 dari 10 latihan"),
    );
  });

  test(
    "MOTIVASI-006 Tantangan sendiri sampai tercapai",
    EDGE,
    async ({ page, createAccount, completeWorkouts, sql }) => {
      await Given("Minggu, 14 Maret 2032, Budi menyelesaikan 5 latihan, dan Ani sudah 5 minggu berhenti", async () => {
        await clearYear(sql, 2032);
        const budi = await createAccount({ name: "Budi", startedOn: "2032-01-01" });
        const ani = await createAccount({ name: "Ani", startedOn: "2032-01-01" });
        await completeWorkouts(budi, "2032-03-13", 5);
        await completeWorkouts(ani, "2032-02-08", 3);
        await page.clock.setFixedTime("2032-03-14T10:00:00+07:00");
        await loginAs(page, budi);
      });
      await When("Budi membuka Hari ini", () => page.goto("/"));
      await Then("Ani tidak dihitung, dan targetnya 5 latihan sudah tercapai", async () => {
        await expect(challenge(page)).toContainText("Tercapai! 5 dari 5 latihan");
        await expect(challenge(page)).not.toContainText("bareng");
        await expect(challenge(page)).not.toContainText("Ani");
      });
    },
  );

  test("MOTIVASI-007 Data akun lain di tantangan", NEGATIVE, async ({ page, createAccount, check, sql }) => {
    const date = "2033-03-16";
    const [budi, ani] = await Given("Budi dan Ani sama-sama aktif", async () => {
      await clearYear(sql, 2033);
      const accounts = [await createAccount({ name: "Budi" }), await createAccount({ name: "Ani" })];
      for (const account of accounts) await check(account, date);
      return accounts;
    });
    await Then(
      "yang dikirim ke Budi hanya nama dan jumlah latihan Ani, tanpa email, jadwal, atau tanggal",
      async () => {
        await loginAs(page, budi);
        const { members } = await (await page.request.get(`/api/challenge?date=${date}`)).json();
        expect(members).toEqual([
          { id: budi.id, name: "Budi", isMe: true, done: 1, planned: 6 },
          { id: ani.id, name: "Ani", isMe: false, done: 1, planned: 6 },
        ]);
      },
    );
  });

  test("MOTIVASI-008 Tantangan gagal dimuat", NEGATIVE, async ({ page, account }) => {
    await Given("server gagal mengirim tantangan", async () => {
      await loginAs(page, account);
      await page.route("**/api/challenge*", (route) => route.fulfill({ status: 500, body: "" }));
    });
    await When("membuka Hari ini dan menyelesaikan latihan", async () => {
      await page.goto("/");
      await finishCardio(page);
    });
    await Then("checklist tetap berfungsi, hanya kartu tantangannya yang tidak ada", async () => {
      await expect(celebration(page)).toContainText("Latihan selesai!");
      await expect(page.getByRole("button", { name: "Selesai. Ketuk untuk batal" })).toBeVisible();
      await expect(challenge(page)).toHaveCount(0);
    });
  });

  test("MOTIVASI-009 Membagikan latihan", POSITIVE, async ({ page, account }) => {
    await Given("HP punya menu share, dan latihan hari ini baru selesai", async () => {
      await page.addInitScript(() => {
        navigator.canShare = () => true;
        navigator.share = async (data) => {
          const { name, type } = data?.files?.[0] ?? {};
          document.title = `${name} ${type}`;
        };
      });
      await loginAs(page, account);
      await page.goto("/");
      await finishCardio(page);
    });
    await When('menekan "Bagikan"', () => celebration(page).getByRole("button", { name: "Bagikan" }).click());
    await Then("gambar latihannya dikirim ke menu share, dan dialognya tetap terbuka", async () => {
      await expect(page).toHaveTitle("latihan-2026-12-16.png image/png");
      await expect(celebration(page)).toBeVisible();
    });
  });

  test("MOTIVASI-010 Latihan selesai tanpa menu share", EDGE, async ({ page, account }) => {
    await Given("browser tidak punya menu share, misalnya lewat http", async () => {
      await page.addInitScript(() => Object.defineProperty(navigator, "canShare", { value: undefined }));
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menyelesaikan latihan hari ini", () => finishCardio(page));
    await Then('tombolnya jadi "Simpan", dan gambarnya terunduh', async () => {
      const download = page.waitForEvent("download");
      await celebration(page).getByRole("link", { name: "Simpan" }).click();
      expect((await download).suggestedFilename()).toBe("latihan-2026-12-16.png");
    });
  });

  test("MOTIVASI-011 Animasi dikurangi di pengaturan HP", EDGE, async ({ page, account }) => {
    const animations = () =>
      page
        .locator(".confetti span")
        .evaluateAll((pieces) => [...new Set(pieces.map((p) => getComputedStyle(p).animationName))]);
    await Given("Kurangi Gerakan aktif di HP", async () => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await loginAs(page, account);
      await page.goto("/");
    });
    await When("menyelesaikan latihan hari ini", () => finishCardio(page));
    await Then("konfeti tetap tampil, tapi hanya memudar di tempat dan tidak berjatuhan", async () => {
      await expect(page.locator(".confetti")).toBeVisible();
      expect(await animations()).toEqual(["confetti-fade"]);
    });
  });
});
