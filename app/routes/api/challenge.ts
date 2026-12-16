import { requireApiUser } from "@/lib/api/api.server";
import { getChallenge } from "@/lib/challenge/challenge.server";
import { isDateKey } from "@/lib/date";
import type { Route } from "./+types/challenge";

// GET /api/challenge?date=YYYY-MM-DD  (tanggal hari ini di perangkat)
export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireApiUser(request);
  const date = new URL(request.url).searchParams.get("date");
  if (!isDateKey(date)) return Response.json({ error: "Tanggal tidak valid" }, { status: 400 });
  return Response.json(await getChallenge(user, date));
}
