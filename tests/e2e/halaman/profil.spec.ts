import type { Page } from "@playwright/test";
import { loginAs, submitLogin } from "../support/actions";
import { expect, PASSWORD, test } from "../support/fixtures";
import { Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

const NEW_PASSWORD = "password-baru";

const profile = (page: Page) => page.getByRole("region", { name: "Data akun" });
const password = (page: Page) => page.getByRole("region", { name: "Ganti password" });

async function saveProfile(page: Page, data: { Nama?: string; Email?: string }) {
  for (const [label, value] of Object.entries(data)) await profile(page).getByLabel(label).fill(value);
  await profile(page).getByRole("button", { name: "Simpan" }).click();
}

async function changePassword(page: Page, current: string, next: string) {
  await password(page).getByLabel("Password sekarang").fill(current);
  await password(page).getByLabel("Password baru").fill(next);
  await password(page).getByRole("button", { name: "Ganti password" }).click();
}

test.describe("Halaman Profil", () => {
  test.beforeEach(async ({ page, account }) => {
    await Given("sudah login dan sedang di Profil", async () => {
      await loginAs(page, account);
      await page.goto("/profil");
    });
  });

  test("PROFIL-001 Menampilkan data akun", POSITIVE, async ({ page, account }) => {
    await Then("nama dan email akun sudah terisi, sedangkan kolom password kosong", async () => {
      await expect(profile(page).getByLabel("Nama")).toHaveValue(account.name);
      await expect(profile(page).getByLabel("Email")).toHaveValue(account.email);
      await expect(password(page).getByLabel("Password sekarang")).toHaveValue("");
    });
  });

  test("PROFIL-002 Mengubah nama", POSITIVE, async ({ page }) => {
    await When('mengganti nama jadi "Budi Santoso"', () => saveProfile(page, { Nama: "Budi Santoso" }));
    await Then("muncul pesan tersimpan dan nama di bagian atas ikut berubah", async () => {
      await expect(profile(page).getByRole("status")).toHaveText("Data akun tersimpan.");
      await expect(page.getByText("Budi Santoso", { exact: true })).toBeVisible();
    });
  });

  test("PROFIL-003 Mengubah email", POSITIVE, async ({ page, account, openDevice }) => {
    const email = `baru-${account.email}`;
    await When("mengganti email", async () => {
      await saveProfile(page, { Email: email });
      await expect(profile(page).getByRole("status")).toHaveText("Data akun tersimpan.");
    });
    await Then("login berikutnya memakai email baru, dan email lama ditolak", async () => {
      const device = await openDevice();
      await submitLogin(device, account.email);
      await expect(device.getByRole("alert")).toHaveText("Email atau password salah.");
      await submitLogin(device, email);
      await expect(device).toHaveURL("/");
    });
  });

  test("PROFIL-004 Email sudah dipakai akun lain", NEGATIVE, async ({ page, account, createAccount }) => {
    const other = await Given("ada akun lain", () => createAccount({ name: "Ani" }));
    await When("mengganti email jadi email akun itu", () => saveProfile(page, { Email: other.email }));
    await Then('muncul pesan "Email ini sudah dipakai akun lain." dan email tidak berubah', async () => {
      await expect(profile(page).getByRole("alert")).toHaveText("Email ini sudah dipakai akun lain.");
      await page.reload();
      await expect(profile(page).getByLabel("Email")).toHaveValue(account.email);
    });
  });

  test("PROFIL-005 Nama hanya berisi spasi", NEGATIVE, async ({ page, account }) => {
    await When("mengganti nama jadi spasi saja", () => saveProfile(page, { Nama: "   " }));
    await Then('muncul pesan "Nama wajib diisi" dan nama tidak berubah', async () => {
      await expect(profile(page).getByRole("alert")).toHaveText("Nama wajib diisi");
      await page.reload();
      await expect(profile(page).getByLabel("Nama")).toHaveValue(account.name);
    });
  });

  test("PROFIL-006 Mengganti password", POSITIVE, async ({ page, account, openDevice }) => {
    await When("mengisi password sekarang dan password baru", () => changePassword(page, PASSWORD, NEW_PASSWORD));
    await Then("muncul pesan berhasil dan kolomnya dikosongkan", async () => {
      await expect(password(page).getByRole("status")).toHaveText("Password sudah diganti.");
      await expect(password(page).getByLabel("Password sekarang")).toHaveValue("");
      await expect(password(page).getByLabel("Password baru")).toHaveValue("");
    });
    await Then("login berikutnya memakai password baru, dan password lama ditolak", async () => {
      const device = await openDevice();
      await submitLogin(device, account.email, PASSWORD);
      await expect(device.getByRole("alert")).toHaveText("Email atau password salah.");
      await submitLogin(device, account.email, NEW_PASSWORD);
      await expect(device).toHaveURL("/");
    });
  });

  test("PROFIL-007 Password sekarang salah", NEGATIVE, async ({ page, account }) => {
    await When("mengisi password sekarang yang salah", () => changePassword(page, "bukan-ini", NEW_PASSWORD));
    await Then('muncul pesan "Password sekarang salah." dan password lama tetap berlaku', async () => {
      await expect(password(page).getByRole("alert")).toHaveText("Password sekarang salah.");
      await loginAs(page, account);
    });
  });

  test("PROFIL-008 Password baru terlalu pendek", NEGATIVE, async ({ page, account }) => {
    await When("mengirim password baru 7 karakter tanpa lewat pemeriksaan browser", async () => {
      await password(page)
        .locator("form")
        .evaluate((form: HTMLFormElement) => {
          form.noValidate = true;
        });
      await changePassword(page, PASSWORD, "1234567");
    });
    await Then("server menolaknya dan password lama tetap berlaku", async () => {
      await expect(password(page).getByRole("alert")).toHaveText("Password baru minimal 8 karakter");
      await loginAs(page, account);
    });
  });

  test("PROFIL-009 Ganti password mengeluarkan perangkat lain", POSITIVE, async ({ page, account, openDevice }) => {
    const device = await openDevice();
    await Given("akun yang sama juga login di perangkat lain", async () => {
      await loginAs(device, account);
      await device.goto("/");
      await expect(device).toHaveURL("/");
    });
    await When("mengganti password di perangkat ini", async () => {
      await changePassword(page, PASSWORD, NEW_PASSWORD);
      await expect(password(page).getByRole("status")).toBeVisible();
    });
    await Then("perangkat lain diminta login lagi, sedangkan perangkat ini tetap masuk", async () => {
      await device.reload();
      await expect(device).toHaveURL("/login");
      await page.reload();
      await expect(page).toHaveURL("/profil");
    });
  });
});
