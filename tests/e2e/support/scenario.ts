import { test } from "@playwright/test";

// Langkah skenario. Judulnya ikut tercatat di docs/test-scenario.md.
const step =
  (keyword: string) =>
  <T>(title: string, body: () => T | Promise<T>) =>
    test.step(`${keyword} ${title}`, body);

export const Given = step("Diketahui");
export const When = step("Ketika");
export const Then = step("Maka");

export const POSITIVE = { tag: "@positif" };
export const NEGATIVE = { tag: "@negatif" };
export const EDGE = { tag: "@batas" };
