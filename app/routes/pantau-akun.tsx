import { data, Link, type ShouldRevalidateFunctionArgs } from "react-router";
import { buttonVariants, Icon } from "@/components/atoms";
import { MonthHistory } from "@/components/organisms";
import { useAppContext } from "@/hooks/use-app-context";
import { listAccounts } from "@/lib/auth/auth.server";
import { requireAdmin } from "@/lib/auth/session.server";
import { getWorkout } from "@/lib/data/data.server";
import type { Route } from "./+types/pantau-akun";

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: `${loaderData?.name} | Menjadi Sehat` }];

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const account = (await listAccounts()).find(({ id }) => id === params.id);
  if (!account) throw data(null, { status: 404 });
  return { name: account.name, workout: await getWorkout(account.id) };
}

// Pindah bulan hanya mengubah ?bulan=, datanya sudah ada semua.
export const shouldRevalidate = ({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs) =>
  currentUrl.pathname !== nextUrl.pathname;

export default function PantauAkun({ loaderData }: Route.ComponentProps) {
  const { today } = useAppContext();

  return (
    <div className="space-y-4">
      <Link to="/pantau" className={buttonVariants()}>
        <Icon name="chevron-left" /> Semua akun
      </Link>
      <MonthHistory workout={loaderData.workout} today={today} ownerName={loaderData.name} />
    </div>
  );
}
