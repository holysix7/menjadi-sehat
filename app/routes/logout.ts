import { redirect } from "react-router";
import { endSession } from "@/lib/auth/session.server";
import type { Route } from "./+types/logout";

// Dibuka langsung lewat URL: tidak logout, cukup kembali ke aplikasi.
export const loader = () => redirect("/");

export const action = ({ request }: Route.ActionArgs) => endSession(request);
