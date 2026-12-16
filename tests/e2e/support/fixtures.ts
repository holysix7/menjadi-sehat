import { randomUUID } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";
import postgres from "postgres";
import { hashPassword } from "@/lib/auth/password.server";
import { addDays } from "@/lib/date";
import { FIRST_VERSION, initialPlan, taskKeys } from "@/lib/plan";
import { TEST_DATABASE_URL } from "./database";

/** Jam di browser selalu Rabu, 16 Desember 2026 pukul 10.00 WIB, supaya hasil tes tidak bergantung hari. */
export const TODAY = "2026-12-16";
export const NOW = `${TODAY}T10:00:00+07:00`;
export const PASSWORD = "password-tes";

export interface Account {
  id: string;
  name: string;
  email: string;
}

interface TestFixtures {
  createAccount: (data?: { name?: string; startedOn?: string; isAdmin?: boolean }) => Promise<Account>;
  /** Akun baru dengan jadwal awal, belum pernah latihan. */
  account: Account;
  /** Perangkat lain: browser terpisah dengan cookie sendiri. */
  openDevice: () => Promise<Page>;
  /** Mencentang langsung di database. */
  check: (account: Account, date: string, keys?: Array<string>) => Promise<void>;
  /** Menyelesaikan `count` latihan terakhir sampai tanggal `end`. Hari istirahat dilewati. */
  completeWorkouts: (account: Account, end: string, count: number) => Promise<void>;
}

interface WorkerFixtures {
  sql: postgres.Sql;
  passwordHash: string;
}

const plan = initialPlan(TODAY);

export const test = base.extend<TestFixtures, WorkerFixtures>({
  sql: [
    // biome-ignore lint/correctness/noEmptyPattern: Playwright mewajibkan bentuk ini untuk fixture tanpa dependensi
    async ({}, use) => {
      const sql = postgres(TEST_DATABASE_URL, { max: 2 });
      await use(sql);
      await sql.end();
    },
    { scope: "worker" },
  ],

  passwordHash: [
    // biome-ignore lint/correctness/noEmptyPattern: sama seperti di atas
    async ({}, use) => use(await hashPassword(PASSWORD)),
    { scope: "worker" },
  ],

  context: async ({ context }, use) => {
    await context.clock.setFixedTime(NOW);
    await use(context);
  },

  createAccount: async ({ sql, passwordHash }, use) => {
    const json = (value: unknown) => sql.json(value as postgres.JSONValue);
    await use(async ({ name = "Budi", startedOn = "2026-12-01", isAdmin = false } = {}) => {
      const email = `${randomUUID()}@tes.local`;
      const [{ id }] = await sql<Array<{ id: string }>>`
        INSERT INTO auth.users (name, email, password_hash, started_on, is_admin)
        VALUES (${name}, ${email}, ${passwordHash}, ${startedOn}, ${isAdmin})
        RETURNING id
      `;
      const { from, week, exercises } = FIRST_VERSION;
      await sql`
        INSERT INTO workout.plan_versions (user_id, starts_on, week, exercises)
        VALUES (${id}, ${from}, ${json(week)}, ${json(exercises)})
      `;
      return { id, name, email };
    });
  },

  account: async ({ createAccount }, use) => use(await createAccount()),

  openDevice: async ({ browser }, use) => {
    const pages: Array<Page> = [];
    await use(async () => {
      const context = await browser.newContext();
      await context.clock.setFixedTime(NOW);
      const page = await context.newPage();
      pages.push(page);
      return page;
    });
    for (const page of pages) await page.context().close();
  },

  check: async ({ sql }, use) => {
    await use(async (account, date, keys = taskKeys(plan, date)) => {
      await sql`
        INSERT INTO workout.checks (user_id, date, key)
        SELECT ${account.id}::uuid, ${date}::date, unnest(${keys}::text[])
        ON CONFLICT DO NOTHING
      `;
    });
  },

  completeWorkouts: async ({ check }, use) => {
    await use(async (account, end, count) => {
      for (let date = end, left = count; left > 0; date = addDays(date, -1)) {
        if (taskKeys(plan, date).length === 0) continue;
        await check(account, date);
        left--;
      }
    });
  },
});

export { expect };
