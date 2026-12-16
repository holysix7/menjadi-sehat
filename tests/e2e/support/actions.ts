import { expect, type Locator, type Page } from "@playwright/test";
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

/** Baris atas: logo, nama akun, dan menu. */
export const topBar = (page: Page) =>
  page.locator("div", { has: page.getByRole("navigation", { name: "Menu utama" }) }).last();
export const checklist = (page: Page) => page.getByRole("region", { name: "Checklist" });
export const weekSummary = (page: Page) => page.getByRole("region", { name: "Ringkasan minggu" });
export const menu = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Menu utama" }).getByRole("link", { name });

/** Menggeser jari di layar sentuh, mulai dari tengah elemen. */
export async function swipe(page: Page, target: Locator, { x = 0, y = 0 }: { x?: number; y?: number }) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error("Elemen yang digeser tidak terlihat");
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const touch = await page.context().newCDPSession(page);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
  for (let i = 1; i <= 10; i++) {
    const point = { x: start.x + (x * i) / 10, y: start.y + (y * i) / 10 };
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] });
  }
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touch.detach();
}
