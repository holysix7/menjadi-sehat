import { randomUUID } from "node:crypto";
import type { Locator, Page } from "@playwright/test";
import { loginAs, submitLogin, weekSummary } from "../support/actions";
import { type Account, expect, PASSWORD, TODAY, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const NEW_PASSWORD = "password-baru";

const form = (page: Page) => page.getByRole("region", { name: "Daftarkan akun baru" });
const row = (page: Page, { email }: Pick<Account, "email">) => page.getByRole("listitem").filter({ hasText: email });
const newEmail = () => `${randomUUID()}@tes.local`;

async function register(page: Page, name: string, email: string, password = NEW_PASSWORD) {
  await form(page).getByLabel("Nama").fill(name);
  await form(page).getByLabel("Email").fill(email);
  await form(page).getByLabel("Password awal").fill(password);
  await form(page).getByRole("button", { name: "Daftarkan" }).click();
}

async function resetPassword(page: Page, account: Account, password: string) {
  await row(page, account)
    .getByRole("button", { name: `Ganti password ${account.name}` })
    .click();
  await row(page, account).getByLabel(`Password baru untuk ${account.name}`).fill(password);
  await row(page, account).getByRole("button", { name: "Simpan password" }).click();
}

/** Mematikan pemeriksaan browser, supaya yang diuji pemeriksaan di server. */
const skipBrowserCheck = (form: Locator) =>
  form.evaluate((element: HTMLFormElement) => {
    element.noValidate = true;
  });

test.describe("Halaman Admin", () => {
  let admin: Account;

  test.beforeEach(async ({ page, createAccount }) => {
    await Given("sudah login sebagai admin", async () => {
      admin = await createAccount({ name: "Budi", isAdmin: true });
      await loginAs(page, admin);
    });
  });

  test("ADMIN-001 Membuka halaman Admin dari Profil", POSITIVE, async ({ page, createAccount }) => {
    const ani = await Given("ada akun Ani", () => createAccount({ name: "Ani" }));
    await When('menekan "Kelola akun" di Profil', async () => {
      await page.goto("/profil");
      await page.getByRole("link", { name: "Kelola akun" }).click();
    });
    await Then("semua akun tampil, dan hanya admin yang diberi tanda", async () => {
      await expect(page).toHaveURL("/admin");
      await expect(row(page, admin)).toContainText("admin");
      await expect(row(page, ani)).toContainText("Ani");
      await expect(row(page, ani)).not.toContainText("admin");
    });
  });

  test("ADMIN-002 Mendaftarkan akun baru", POSITIVE, async ({ page, openDevice }) => {
    const email = newEmail();
    await When("mengisi nama, email dengan huruf besar, dan password awal", async () => {
      await page.goto("/admin");
      await register(page, "Citra", email.toUpperCase());
    });
    await Then("muncul pesan berhasil, kolomnya kosong, dan akunnya masuk daftar", async () => {
      await expect(form(page).getByRole("status")).toHaveText("Akun Citra sudah dibuat.");
      await expect(form(page).getByLabel("Nama")).toHaveValue("");
      await expect(form(page).getByLabel("Password awal")).toHaveValue("");
      await expect(row(page, { email })).toContainText("Citra");
    });
    await Then("akun itu bisa login dengan jadwal awal, dan bukan admin", async () => {
      const device = await openDevice();
      await submitLogin(device, email, NEW_PASSWORD);
      await expect(weekSummary(device)).toContainText("0 dari 6 latihan selesai");
      expect((await device.goto("/admin"))?.status()).toBe(404);
    });
  });

  test("ADMIN-003 Email sudah terdaftar", NEGATIVE, async ({ page, createAccount, sql }) => {
    const ani = await Given("ada akun Ani", () => createAccount({ name: "Ani" }));
    await When("mendaftarkan akun lain dengan email Ani", async () => {
      await page.goto("/admin");
      await register(page, "Citra", ani.email);
    });
    await Then("ditolak, isiannya tidak hilang, dan akun Ani tidak berubah", async () => {
      await expect(form(page).getByRole("alert")).toHaveText("Email ini sudah dipakai akun lain.");
      await expect(form(page).getByLabel("Nama")).toHaveValue("Citra");
      expect(await sql`SELECT name FROM auth.users WHERE email = ${ani.email}`).toEqual([{ name: "Ani" }]);
      await loginAs(page, ani);
    });
  });

  test("ADMIN-004 Data akun baru tidak valid", NEGATIVE, async ({ page, sql }) => {
    const email = newEmail();
    await Given("pemeriksaan di browser dilewati", async () => {
      await page.goto("/admin");
      await skipBrowserCheck(form(page).locator("form"));
    });
    const cases = [
      ["   ", email, NEW_PASSWORD, "Nama wajib diisi"],
      ["Citra", "bukan-email", NEW_PASSWORD, "Format email belum benar"],
      ["Citra", email, "1234567", "Password baru minimal 8 karakter"],
    ];
    await Then("server menolak nama kosong, email salah, dan password 7 karakter", async () => {
      for (const [name, address, password, message] of cases) {
        await register(page, name, address, password);
        await expect(form(page).getByRole("alert")).toHaveText(message);
      }
      expect(await sql`SELECT 1 FROM auth.users WHERE email = ${email}`).toHaveLength(0);
    });
  });

  test("ADMIN-005 Mengganti password yang lupa", POSITIVE, async ({ page, createAccount, check, openDevice }) => {
    const ani = await createAccount({ name: "Ani" });
    const device = await openDevice();
    await Given("Ani masih login di HP-nya dan sudah latihan hari ini", async () => {
      await check(ani, TODAY);
      await loginAs(device, ani);
      await device.goto("/");
      await expect(weekSummary(device)).toContainText("1 dari 6 latihan selesai");
    });
    await When("admin menyimpan password baru untuk Ani", async () => {
      await page.goto("/admin");
      await resetPassword(page, ani, NEW_PASSWORD);
    });
    await Then("muncul pesan berhasil dan formnya tertutup", async () => {
      await expect(row(page, ani).getByRole("status")).toHaveText("Password Ani sudah diganti.");
      await expect(row(page, ani).getByRole("textbox")).toHaveCount(0);
    });
    await Then("HP Ani keluar, password lama ditolak, dan password baru membuka data yang sama", async () => {
      await device.reload();
      await expect(device).toHaveURL("/login");
      await submitLogin(device, ani.email, PASSWORD);
      await expect(device.getByRole("alert")).toHaveText("Email atau password salah.");
      await submitLogin(device, ani.email, NEW_PASSWORD);
      await expect(weekSummary(device)).toContainText("1 dari 6 latihan selesai");
    });
    await Then("admin tetap login", async () => {
      await page.reload();
      await expect(page).toHaveURL("/admin");
    });
  });

  test("ADMIN-006 Password pengganti terlalu pendek", NEGATIVE, async ({ page, createAccount }) => {
    const ani = await createAccount({ name: "Ani" });
    await When("menyimpan password 7 karakter untuk Ani tanpa lewat pemeriksaan browser", async () => {
      await page.goto("/admin");
      await row(page, ani).getByRole("button", { name: "Ganti password Ani" }).click();
      await skipBrowserCheck(row(page, ani).locator("form"));
      await row(page, ani).getByLabel("Password baru untuk Ani").fill("1234567");
      await row(page, ani).getByRole("button", { name: "Simpan password" }).click();
    });
    await Then("ditolak, formnya tetap terbuka, dan password lama Ani tetap berlaku", async () => {
      await expect(row(page, ani).getByRole("alert")).toHaveText("Password baru minimal 8 karakter");
      await expect(row(page, ani).getByRole("textbox")).toHaveValue("1234567");
      await loginAs(page, ani);
    });
  });

  test("ADMIN-007 Password admin sendiri", EDGE, async ({ page }) => {
    await Then("di baris sendiri hanya ada tombol ke Profil", async () => {
      await page.goto("/admin");
      await expect(row(page, admin).getByRole("link", { name: "Buka Profil" })).toBeVisible();
      await expect(row(page, admin).getByRole("button")).toHaveCount(0);
    });
    await When("mengirim penggantian password sendiri langsung ke server", () =>
      page.request.post("/admin", { form: { intent: "reset", userId: admin.id, newPassword: NEW_PASSWORD } }),
    );
    await Then("password lama tetap berlaku", () => loginAs(page, admin));
  });

  test(
    "ADMIN-008 Akun biasa tidak bisa membuka halaman Admin",
    NEGATIVE,
    async ({ createAccount, openDevice, sql }) => {
      const ani = await createAccount({ name: "Ani" });
      const email = newEmail();
      const page = await openDevice();
      await Given("Ani, yang bukan admin, login di HP-nya", () => loginAs(page, ani));
      await Then('tidak ada "Kelola akun" di Profil, dan /admin dijawab 404', async () => {
        await page.goto("/profil");
        await expect(page.getByRole("region", { name: "Data akun" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Kelola akun" })).toHaveCount(0);
        expect((await page.goto("/admin"))?.status()).toBe(404);
        await expect(page.getByRole("heading")).toHaveText("Halaman ini nggak ada");
      });
      await When("Ani mendaftarkan akun dan mengganti password admin langsung ke server", async () => {
        const requests: Array<Record<string, string>> = [
          { intent: "create", name: "Citra", email, password: NEW_PASSWORD },
          { intent: "reset", userId: admin.id, newPassword: NEW_PASSWORD },
        ];
        for (const data of requests) expect((await page.request.post("/admin", { form: data })).status()).toBe(404);
      });
      await Then("dua-duanya ditolak dan tidak ada yang berubah", async () => {
        expect(await sql`SELECT 1 FROM auth.users WHERE email = ${email}`).toHaveLength(0);
        await loginAs(page, admin);
      });
    },
  );
});
