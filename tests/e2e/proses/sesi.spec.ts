import { checklist, loginAs, submitLogin, topBar, weekSummary } from "../support/actions";
import { expect, TODAY, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

test.describe("Proses sesi login", () => {
  test("SESI-001 Membuka halaman tanpa login", NEGATIVE, async ({ page }) => {
    await Then("Hari ini, Jadwal, Riwayat, Profil, Admin, dan Pantau semuanya mengarah ke halaman Masuk", async () => {
      for (const path of ["/", "/jadwal", "/riwayat", "/profil", "/admin", "/pantau"]) {
        await page.goto(path);
        await expect(page).toHaveURL("/login");
      }
    });
  });

  test("SESI-002 Keluar dari akun", POSITIVE, async ({ page, context, account }) => {
    await Given("sedang di Profil", async () => {
      await loginAs(page, account);
      await page.goto("/profil");
    });
    const oldCookies = await context.cookies();
    await When("menekan Keluar", () => page.getByRole("button", { name: "Keluar" }).click());
    await Then("kembali ke halaman Masuk, dan halaman lain minta login lagi", async () => {
      await expect(page).toHaveURL("/login");
      await page.goto("/");
      await expect(page).toHaveURL("/login");
    });
    await Then("cookie lama sudah tidak berlaku walaupun dipasang lagi", async () => {
      await context.addCookies(oldCookies);
      expect((await page.request.get("/api/workout")).status()).toBe(401);
    });
  });

  test("SESI-003 Membuka /logout lewat alamat", EDGE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka /logout langsung", () => page.goto("/logout"));
    await Then("tidak keluar, hanya kembali ke Hari ini", async () => {
      await expect(page).toHaveURL("/");
      await expect(checklist(page)).toBeVisible();
    });
  });

  test("SESI-004 Sesi habis saat aplikasi masih terbuka", NEGATIVE, async ({ page, account, sql }) => {
    await Given("Hari ini terbuka, lalu sesinya kedaluwarsa", async () => {
      await loginAs(page, account);
      await page.goto("/");
      await expect(checklist(page)).toBeVisible();
      await sql`
        UPDATE auth.sessions SET created_at = now() - interval '2 days', expires_at = now() - interval '1 day'
        WHERE user_id = ${account.id}
      `;
    });
    await When("mencentang latihan", () => checklist(page).getByRole("button").click());
    await Then("diarahkan ke halaman Masuk dan centangannya tidak tersimpan", async () => {
      await expect(page).toHaveURL("/login");
      expect(await sql`SELECT 1 FROM workout.checks WHERE user_id = ${account.id}`).toHaveLength(0);
    });
  });

  test("SESI-005 Login bertahan 90 hari", POSITIVE, async ({ page, context, account }) => {
    await When("login lewat halaman Masuk", async () => {
      await submitLogin(page, account.email);
      await expect(page).toHaveURL("/");
    });
    await Then("cookie berlaku 90 hari dan tidak bisa dibaca JavaScript", async () => {
      const cookie = (await context.cookies()).find((c) => c.name === "sesi");
      const days = ((cookie?.expires ?? 0) * 1000 - Date.now()) / 86_400_000;
      expect(Math.round(days)).toBe(90);
      expect(cookie?.httpOnly).toBe(true);
    });
  });

  test("SESI-006 Data dua akun terpisah", POSITIVE, async ({ page, createAccount, openDevice }) => {
    const [budi, ani] = await Given("Budi dan Ani login di perangkat masing-masing", async () => [
      await createAccount({ name: "Budi" }),
      await createAccount({ name: "Ani" }),
    ]);
    const aniPage = await openDevice();
    await loginAs(page, budi);
    await loginAs(aniPage, ani);

    await When("Budi mencentang latihan hari ini", async () => {
      await page.goto("/");
      await checklist(page).getByRole("button").click();
      await expect(weekSummary(page)).toContainText("1 dari 6 latihan selesai");
    });
    await Then("latihan Ani tetap belum selesai", async () => {
      await aniPage.goto("/");
      await expect(topBar(aniPage).getByText("Ani", { exact: true })).toBeVisible();
      await expect(weekSummary(aniPage)).toContainText("0 dari 6 latihan selesai");
    });
  });

  test("SESI-007 Ganti akun di perangkat yang sama", EDGE, async ({ page, createAccount, check }) => {
    const budi = await createAccount({ name: "Budi" });
    const ani = await createAccount({ name: "Ani" });
    await Given("Budi login dengan latihan hari ini sudah selesai", async () => {
      await check(budi, TODAY);
      await submitLogin(page, budi.email);
      await expect(weekSummary(page)).toContainText("1 dari 6 latihan selesai");
    });
    await When("Budi keluar lalu Ani masuk", async () => {
      await page.goto("/profil");
      await page.getByRole("button", { name: "Keluar" }).click();
      await expect(page).toHaveURL("/login");
      await submitLogin(page, ani.email);
    });
    await Then("yang tampil nama dan data Ani", async () => {
      await expect(topBar(page).getByText("Ani", { exact: true })).toBeVisible();
      await expect(weekSummary(page)).toContainText("0 dari 6 latihan selesai");
    });
  });
});
