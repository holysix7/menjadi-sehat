import { readBody, requireApiUser } from "@/lib/api/api.server";
import { setChecks } from "@/lib/data/data.server";
import { setChecksSchema } from "@/lib/plan/plan.schema";
import type { Route } from "./+types/checks";

// POST /api/checks  { date, keys, checked }
export async function action({ request }: Route.ActionArgs) {
  const user = await requireApiUser(request);
  await setChecks(user.id, await readBody(request, setChecksSchema));
  return Response.json({ ok: true });
}
