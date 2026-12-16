import { AdminLink, LogoutButton, PageHeader } from "@/components/molecules";
import { PasswordForm, ProfileForm } from "@/components/organisms";
import { passwordSchema, profileSchema } from "@/lib/auth/auth.schema";
import { changePassword, updateProfile } from "@/lib/auth/auth.server";
import { endOtherSessions, requireUser } from "@/lib/auth/session.server";
import type { Route } from "./+types/profil";

export const meta = () => [{ title: "Profil | Menjadi Sehat" }];

export async function loader({ request }: Route.LoaderArgs) {
  const { name, email, isAdmin } = await requireUser(request);
  return { name, email, isAdmin };
}

const fail = (message: string) => ({ ok: false, message });
const success = (message: string) => ({ ok: true, message });

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request);
  const { intent, ...values } = Object.fromEntries(await request.formData());

  if (intent === "password") {
    const input = passwordSchema.safeParse(values);
    if (!input.success) return fail(input.error.issues[0].message);
    if (!(await changePassword(user.id, input.data))) return fail("Password sekarang salah.");
    await endOtherSessions(request, user.id);
    return success("Password sudah diganti.");
  }

  const input = profileSchema.safeParse(values);
  if (!input.success) return fail(input.error.issues[0].message);
  if (!(await updateProfile(user.id, input.data))) return fail("Email ini sudah dipakai akun lain.");
  return success("Data akun tersimpan.");
}

export default function Profil({ loaderData }: Route.ComponentProps) {
  return (
    <div className="space-y-5">
      <PageHeader title="Profil" action={<LogoutButton />} />
      {loaderData.isAdmin && <AdminLink />}
      <ProfileForm name={loaderData.name} email={loaderData.email} />
      <PasswordForm />
    </div>
  );
}
