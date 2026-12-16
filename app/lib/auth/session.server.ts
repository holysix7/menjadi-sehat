// Sesi login disimpan di tabel sessions. Cookie hanya berisi token acak,
// dan database hanya menyimpan hash dari token itu.
import { createHash, randomBytes } from "node:crypto";
import { createCookie, data, redirect } from "react-router";
import { db } from "@/lib/db/db.server";

export interface User {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

const SESSION_DAYS = 90;

const cookie = createCookie("sesi", {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
});

const hashToken = (token: string) => createHash("sha256").update(token).digest();

// Lewat http://192.168.x.x cookie `secure` ditolak browser, jadi hanya dipakai saat https.
const isHttps = (request: Request) =>
  (request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol).startsWith("https");

async function readToken(request: Request) {
  const token: unknown = await cookie.parse(request.headers.get("Cookie"));
  return typeof token === "string" && token ? token : null;
}

export async function getUser(request: Request): Promise<User | null> {
  const token = await readToken(request);
  if (!token) return null;
  const [user] = await db()<Array<User>>`
    SELECT users.id, users.name, users.email, users.is_admin AS "isAdmin"
    FROM auth.sessions
    JOIN auth.users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ${hashToken(token)} AND sessions.expires_at > now()
  `;
  return user ? { ...user } : null;
}

/** Untuk halaman: yang belum login diarahkan ke /login. */
export async function requireUser(request: Request) {
  const user = await getUser(request);
  if (!user) throw redirect("/login");
  return user;
}

/** Untuk halaman Admin: akun biasa mendapat 404, seolah halamannya tidak ada. */
export async function requireAdmin(request: Request) {
  const user = await requireUser(request);
  if (!user.isAdmin) throw data(null, { status: 404 });
  return user;
}

/** Membuat sesi baru, lalu masuk ke halaman utama. */
export async function startSession(request: Request, userId: string) {
  const token = randomBytes(32).toString("base64url");
  const sql = db();
  await sql`DELETE FROM auth.sessions WHERE expires_at < now()`;
  await sql`
    INSERT INTO auth.sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${userId}, now() + make_interval(days => ${SESSION_DAYS}))
  `;
  return redirect("/", {
    headers: { "Set-Cookie": await cookie.serialize(token, { secure: isHttps(request) }) },
  });
}

/** Mengeluarkan akun ini dari semua perangkat lain, misal setelah ganti password. */
export async function endOtherSessions(request: Request, userId: string) {
  const token = await readToken(request);
  await db()`DELETE FROM auth.sessions WHERE user_id = ${userId} AND token_hash <> ${hashToken(token ?? "")}`;
}

export async function endSession(request: Request) {
  const token = await readToken(request);
  if (token) await db()`DELETE FROM auth.sessions WHERE token_hash = ${hashToken(token)}`;
  return redirect("/login", { headers: { "Set-Cookie": await cookie.serialize("", { maxAge: 0 }) } });
}
