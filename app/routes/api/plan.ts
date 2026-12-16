import { readBody, requireApiUser } from "@/lib/api/api.server";
import { savePlan } from "@/lib/data/data.server";
import { planVersionSchema } from "@/lib/plan/plan.schema";
import type { Route } from "./+types/plan";

// POST /api/plan  { from, week, exercises }
export async function action({ request }: Route.ActionArgs) {
  const user = await requireApiUser(request);
  await savePlan(user.id, await readBody(request, planVersionSchema));
  return Response.json({ ok: true });
}
