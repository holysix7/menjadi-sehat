import { loginAs, submitLogin, topBar } from "../support/actions";
import { expect, test } from "../support/fixtures";
import { EDGE, Given, NEGATIVE, POSITIVE, Then, When } from "../support/scenario";

test.describe("Halaman Masuk", () => {
  test("LOGIN-001 Masuk dengan email dan password yang benar", POSITIVE, async ({ page, account }) => {
    await When("mengisi email dan password yang benar", () => submitLogin(page, account.email));
    await Then("halaman Hari ini terbuka dengan nama akun di atasnya", async () => {
      await expect(page).toHaveURL("/");
      await expect(topBar(page).getByText(account.name, { exact: true })).toBeVisible();
    });
  });

  test("LOGIN-002 Email ditulis dengan huruf besar", EDGE, async ({ page, account }) => {
    await When("mengisi email yang sama dengan huruf besar semua", () =>
      submitLogin(page, account.email.toUpperCase()),
    );
    await Then("tetap berhasil masuk", () => expect(page).toHaveURL("/"));
  });

  test("LOGIN-003 Password salah", NEGATIVE, async ({ page, account }) => {
    await When("mengisi email yang benar dengan password yang salah", () =>
      submitLogin(page, account.email, "bukan-ini"),
    );
    await Then('muncul pesan "Email atau password salah." dan tetap di halaman Masuk', async () => {
      await expect(page.getByRole("alert")).toHaveText("Email atau password salah.");
      await expect(page).toHaveURL("/login");
    });
  });

  test("LOGIN-004 Email tidak terdaftar", NEGATIVE, async ({ page }) => {
    await When("mengisi email yang tidak terdaftar", () => submitLogin(page, "tidak-ada@tes.local"));
    await Then("pesannya sama dengan password salah, jadi tidak membocorkan email mana yang terdaftar", () =>
      expect(page.getByRole("alert")).toHaveText("Email atau password salah."),
    );
  });

  test("LOGIN-005 Form kosong atau format email salah", NEGATIVE, async ({ page }) => {
    const submitted: Array<string> = [];
    page.on("request", (req) => req.method() === "POST" && submitted.push(req.url()));

    await When("menekan Masuk dengan form kosong, lalu dengan email tanpa @", async () => {
      await submitLogin(page, "", "");
      await submitLogin(page, "bukan-email", "apa-saja");
    });
    await Then("form tidak terkirim dan tetap di halaman Masuk", async () => {
      await expect(page.locator("input:invalid")).toHaveCount(1);
      await expect(page).toHaveURL("/login");
      expect(submitted).toEqual([]);
    });
  });

  test("LOGIN-006 Membuka halaman Masuk padahal sudah login", EDGE, async ({ page, account }) => {
    await Given("sudah login", () => loginAs(page, account));
    await When("membuka /login", () => page.goto("/login"));
    await Then("langsung diarahkan ke Hari ini", () => expect(page).toHaveURL("/"));
  });

  test("LOGIN-007 Tidak ada halaman daftar", NEGATIVE, async ({ page }) => {
    await When("membuka halaman Masuk", () => page.goto("/login"));
    await Then("tidak ada link daftar, dan /daftar dijawab 404", async () => {
      await expect(page.getByRole("button", { name: "Masuk" })).toBeVisible();
      await expect(page.getByRole("link")).toHaveCount(0);
      expect((await page.request.get("/daftar")).status()).toBe(404);
    });
  });
});
