import { Link } from "react-router";
import { buttonVariants, Icon } from "@/components/atoms";
import { PageHeader } from "@/components/molecules";
import { AccountForm, AccountList } from "@/components/organisms";
import { createAccount } from "@/lib/auth/account.server";
import { accountSchema, resetPasswordSchema } from "@/lib/auth/auth.schema";
import { listAccounts, resetPassword } from "@/lib/auth/auth.server";
import { requireAdmin } from "@/lib/auth/session.server";
import type { Route } from "./+types/admin";

export const meta = () => [{ title: "Kelola akun | Menjadi Sehat" }];

export async function loader({ request }: Route.LoaderArgs) {
  const admin = await requireAdmin(request);
  return { currentId: admin.id, accounts: await listAccounts() };
}

const fail = (message: string) => ({ ok: false, message });
const success = (message: string) => ({ ok: true, message });

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const { intent, ...values } = Object.fromEntries(await request.formData());

  if (intent === "reset") {
    const input = resetPasswordSchema.safeParse(values);
    if (!input.success) return fail(input.error.issues[0].message);
    // Password sendiri tetap harus lewat Profil, yang meminta password lamanya.
    if (input.data.userId === admin.id) return fail("Ganti password sendiri lewat Profil.");
    const name = await resetPassword(input.data);
    return name ? success(`Password ${name} sudah diganti.`) : fail("Akun tidak ditemukan.");
  }

  const input = accountSchema.safeParse(values);
  if (!input.success) return fail(input.error.issues[0].message);
  if (!(await createAccount(input.data))) return fail("Email ini sudah dipakai akun lain.");
  return success(`Akun ${input.data.name} sudah dibuat.`);
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Kelola akun"
        action={
          <Link to="/profil" className={buttonVariants()}>
            <Icon name="chevron-left" /> Profil
          </Link>
        }
      />
      <AccountList accounts={loaderData.accounts} currentId={loaderData.currentId} />
      <AccountForm />
    </div>
  );
}
