import { Outlet, type ShouldRevalidateFunctionArgs } from "react-router";
import { Button } from "@/components/atoms";
import { Notice } from "@/components/molecules";
import { AppLayout } from "@/components/templates";
import type { AppContext } from "@/hooks/use-app-context";
import { useNow } from "@/hooks/use-now";
import { useSaveError, useWorkout } from "@/hooks/use-workout";
import { requireUser } from "@/lib/auth/session.server";
import { toKey } from "@/lib/date";
import type { Route } from "./+types/layout";

export async function loader({ request }: Route.LoaderArgs) {
  return { user: await requireUser(request) };
}

// Halaman di bawah layout ini hanya dirender di browser, karena isinya
// bergantung pada jam perangkat dan pilihan tampilan di localStorage.
export async function clientLoader({ serverLoader }: Route.ClientLoaderArgs) {
  return serverLoader();
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return null;
}

// Pindah tanggal atau halaman tidak perlu bertanya ulang ke server siapa yang login; cukup setelah
// profil disimpan. Sesi yang habis tetap ketahuan dari jawaban 401 di /api/*.
export const shouldRevalidate = ({ formMethod }: ShouldRevalidateFunctionArgs) => formMethod === "POST";

export default function MainLayout({ loaderData }: Route.ComponentProps) {
  const today = toKey(useNow());
  const { data: workout, error, isPending, isFetching, refetch } = useWorkout();
  const saveError = useSaveError();

  return (
    <AppLayout userName={loaderData.user.name} isAdmin={loaderData.user.isAdmin}>
      {isPending && <p className="text-muted">Memuat data...</p>}
      {error && (
        <Notice
          message={`Data gagal dimuat. ${error.message}`}
          action={
            <Button disabled={isFetching} onClick={() => refetch()}>
              {isFetching ? "Mencoba..." : "Coba lagi"}
            </Button>
          }
        />
      )}
      {saveError && <Notice message={`Perubahan terakhir belum tersimpan. ${saveError}`} />}
      {workout && <Outlet context={{ workout, today } satisfies AppContext} />}
    </AppLayout>
  );
}
