import { Link } from "react-router";
import { buttonVariants } from "@/components/atoms";
import { PageHeader } from "@/components/molecules";
import { MonitorList } from "@/components/organisms";
import { useAppContext } from "@/hooks/use-app-context";
import { listAccounts } from "@/lib/auth/auth.server";
import { requireAdmin } from "@/lib/auth/session.server";
import { getWorkouts } from "@/lib/data/data.server";
import type { Route } from "./+types/pantau";

export const meta = () => [{ title: "Pantau | Menjadi Sehat" }];

export async function loader({ request }: Route.LoaderArgs) {
  const admin = await requireAdmin(request);
  const others = (await listAccounts()).filter(({ id }) => id !== admin.id);
  const workouts = await getWorkouts(others.map(({ id }) => id));
  return {
    accounts: others.flatMap(({ id, name }) => {
      const workout = workouts.get(id);
      return workout ? { id, name, workout } : [];
    }),
  };
}

export default function Pantau({ loaderData }: Route.ComponentProps) {
  const { today } = useAppContext();
  const { accounts } = loaderData;

  return (
    <div className="space-y-5">
      <PageHeader title="Pantau" description="Latihan akun lain. Ketuk namanya untuk melihat riwayat." />
      {accounts.length > 0 ? (
        <MonitorList accounts={accounts} today={today} />
      ) : (
        <div className="space-y-3">
          <p>Belum ada akun lain.</p>
          <Link to="/admin" className={buttonVariants()}>
            Daftarkan akun
          </Link>
        </div>
      )}
    </div>
  );
}
