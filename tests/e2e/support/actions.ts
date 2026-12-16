import { expect, type Page } from "@playwright/test";
import { type Account, PASSWORD } from "./fixtures";

/** Mengisi form login lewat tampilan. */
export async function submitLogin(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
}

/** Login langsung ke server, untuk skenario yang bukan tentang halaman masuk. */
export async function loginAs(page: Page, account: Account) {
  const res = await page.request.post("/login", {
    form: { email: account.email, password: PASSWORD },
    maxRedirects: 0,
  });
  expect(res.headers().location).toBe("/");
}

/** Menjalankan aksi lalu menunggu server selesai menyimpannya. */
export async function andSaved(page: Page, action: () => Promise<void>) {
  const saved = page.waitForResponse((res) => /\/api\/(plan|checks)$/.test(res.url()));
  await action();
  expect((await saved).ok()).toBe(true);
}

export const checklist = (page: Page) => page.getByRole("region", { name: "Checklist" });
export const weekSummary = (page: Page) => page.getByRole("region", { name: "Ringkasan minggu" });
export const menu = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Menu utama" }).getByRole("link", { name });
