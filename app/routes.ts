import { index, layout, prefix, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("jadwal", "routes/jadwal.tsx"),
    route("riwayat", "routes/riwayat.tsx"),
    route("profil", "routes/profil.tsx"),
    route("admin", "routes/admin.tsx"),
  ]),
  route("login", "routes/login.tsx"),
  route("logout", "routes/logout.ts"),
  ...prefix("api", [
    route("workout", "routes/api/workout.ts"),
    route("plan", "routes/api/plan.ts"),
    route("checks", "routes/api/checks.ts"),
  ]),
] satisfies RouteConfig;
