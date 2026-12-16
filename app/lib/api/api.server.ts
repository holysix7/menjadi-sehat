import type { z } from "zod";
import { getUser } from "@/lib/auth/session.server";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Untuk route /api/*: yang belum login dijawab 401, bukan diarahkan ke halaman login. */
export async function requireApiUser(request: Request) {
  const user = await getUser(request);
  if (!user) throw fail("Sesi login sudah habis", 401);
  return user;
}

export async function readBody<T>(request: Request, schema: z.ZodType<T>) {
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success) throw fail(result.error.issues[0].message, 400);
  return result.data;
}
