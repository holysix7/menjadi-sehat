import { requireApiUser } from "@/lib/api/api.server";
import { getWorkout } from "@/lib/data/data.server";
import type { Route } from "./+types/workout";

// GET /api/workout
export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireApiUser(request);
  return Response.json(await getWorkout(user.id));
}
