import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { loginAs, menu, swipe } from "../support/actions";
import { type Account, expect, TODAY, test } from "../support/fixtures";
import { Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const row = (page: Page, { id }: Account) => page.locator(`a[href="/pantau/${id}"]`);
const calendar = (page: Page) => page.getByRole("region", { name: "Kalender" });

test.describe("Halaman Pantau", () => {
  let admin: Account;
  let ani: Account;

  test.beforeEach(async ({ page, createAccount, completeWorkouts }) => {
    await Given("login sebagai admin, dan Ani sudah menyelesaikan 4 latihan terakhir", async () => {
      admin = await createAccount({ name: "Budi", isAdmin: true });
      ani = await createAccount({ name: "Ani" });
      await completeWorkouts(ani, TODAY, 4);
      await loginAs(page, admin);
    });
  });

  test("PANTAU-001 Daftar akun lain", POSITIVE, async ({ page }) => {
    await When("membuka menu Pantau", async () => {
      await page.goto("/");
      await menu(page, "Pantau").click();
    });
    await Then("tampil level, latihan hari ini, dan latihan minggu ini milik Ani", async () => {
      await expect(row(page, ani)).toContainText("Ani");
      await expect(row(page, ani)).toContainText("Level 2, Mulai aktif");
      await expect(row(page, ani)).toContainText("Hari ini selesai");
      await expect(row(page, ani)).toContainText("Minggu ini 3 dari 6 latihan, 4x beruntun");
    });
    await Then("akun admin sendiri tidak ada di daftar", () => expect(row(page, admin)).toHaveCount(0));
  });

  test("PANTAU-002 Riwayat satu akun", POSITIVE, async ({ page }) => {
    await When("mengetuk Ani", async () => {
      await page.goto("/pantau");
      await row(page, ani).click();
    });
    await Then("tampil riwayat Ani, bukan riwayat admin", async () => {
      await expect(page).toHaveURL(`/pantau/${ani.id}`);
      await expect(page.getByRole("main").locator("header")).toContainText("AniDesember 2026");
      const figures = page.getByRole("region", { name: "Ringkasan bulan" }).getByRole("definition");
      await expect(figures).toHaveText(["4", "60", "6", "4"]);
      const name = "16 Desember, Lari-jalan, selesai";
      await expect(calendar(page).getByRole("img", { name, exact: true })).toBeVisible();
    });
    await Then("hanya bisa dilihat: tanggal tidak bisa dibuka dan level tidak bisa dibagikan", async () => {
      await expect(calendar(page).getByRole("link")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Bagikan level" })).toHaveCount(0);
    });
    await When("menggeser kalender ke kanan", () => swipe(page, calendar(page), { x: 150 }));
    await Then("tampil November 2026 milik Ani, dan menu Pantau tetap aktif", async () => {
      await expect(page).toHaveURL(`/pantau/${ani.id}?bulan=2026-11`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("November 2026");
      await expect(menu(page, "Pantau")).toHaveAttribute("aria-current", "page");
    });
  });

  test("PANTAU-003 Akun tidak ada", NEGATIVE, async ({ page }) => {
    await Then("id yang tidak terdaftar dan id asal-asalan dijawab 404", async () => {
      for (const id of [randomUUID(), "ani"]) expect((await page.goto(`/pantau/${id}`))?.status()).toBe(404);
    });
  });

  test("PANTAU-004 Akun biasa tidak bisa memantau", NEGATIVE, async ({ openDevice }) => {
    const page = await openDevice();
    await Given("Ani, yang bukan admin, login di HP-nya", async () => {
      await loginAs(page, ani);
      await page.goto("/");
    });
    await Then("menu Pantau tidak ada", async () => {
      await expect(menu(page, "Profil")).toBeVisible();
      await expect(menu(page, "Pantau")).toHaveCount(0);
    });
    await Then("daftar dan riwayat admin dijawab 404, termasuk lewat permintaan data langsung", async () => {
      for (const path of ["/pantau", `/pantau/${admin.id}`, "/pantau.data", `/pantau/${admin.id}.data`]) {
        const res = await page.request.get(path);
        expect(res.status(), path).toBe(404);
        expect(await res.text(), path).not.toContain("startedOn");
      }
    });
  });
});
