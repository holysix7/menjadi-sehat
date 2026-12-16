import { expect, test } from "vitest";
import { passwordSchema, profileSchema } from "../auth.schema";
import { hashPassword, verifyPassword } from "../password.server";

test("password cocok hanya dengan hash-nya sendiri", async () => {
  const hash = await hashPassword("rahasia-123");
  expect(hash).not.toContain("rahasia-123");
  expect(await verifyPassword("rahasia-123", hash)).toBe(true);
  expect(await verifyPassword("rahasia-124", hash)).toBe(false);
});

test("password yang sama menghasilkan hash berbeda", async () => {
  expect(await hashPassword("sama-persis")).not.toBe(await hashPassword("sama-persis"));
});

test("email dirapikan dan password baru yang pendek ditolak", () => {
  expect(profileSchema.parse({ name: " Budi ", email: " Budi@Contoh.COM " })).toEqual({
    name: "Budi",
    email: "budi@contoh.com",
  });
  expect(profileSchema.safeParse({ name: "Budi", email: "bukan-email" }).success).toBe(false);
  expect(passwordSchema.safeParse({ currentPassword: "x", newPassword: "1234567" }).success).toBe(false);
});
