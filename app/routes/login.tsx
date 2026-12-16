import { redirect, useNavigation } from "react-router";
import { LoginForm } from "@/components/organisms";
import { AuthLayout } from "@/components/templates";
import { loginSchema } from "@/lib/auth/auth.schema";
import { checkLogin } from "@/lib/auth/auth.server";
import { getUser, startSession } from "@/lib/auth/session.server";
import type { Route } from "./+types/login";

export const meta = () => [{ title: "Masuk | Menjadi Sehat" }];

export async function loader({ request }: Route.LoaderArgs) {
  if (await getUser(request)) throw redirect("/");
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const input = loginSchema.safeParse(Object.fromEntries(await request.formData()));
  if (!input.success) return { error: input.error.issues[0].message };
  const userId = await checkLogin(input.data);
  if (!userId) return { error: "Email atau password salah." };
  return startSession(request, userId);
}

export default function Login({ actionData }: Route.ComponentProps) {
  const isSubmitting = useNavigation().state !== "idle";

  return (
    <AuthLayout>
      <LoginForm error={actionData?.error} isSubmitting={isSubmitting} />
    </AuthLayout>
  );
}
