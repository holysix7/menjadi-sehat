import { NavLink } from "react-router";
import { Icon } from "@/components/atoms";
import { cn } from "@/lib/utils";
import type { MainNavProps } from "./main-nav.props";

const MENU = [
  { to: "/", label: "Hari ini", icon: "list-checks" },
  { to: "/jadwal", label: "Jadwal", icon: "calendar-days" },
  { to: "/riwayat", label: "Riwayat", icon: "calendar-check" },
  { to: "/pantau", label: "Pantau", icon: "activity", adminOnly: true },
  { to: "/profil", label: "Profil", icon: "user-round" },
] as const;

// Di HP menempel di bawah layar, di layar lebar ikut baris atas.
export const MainNav = ({ isAdmin }: MainNavProps) => (
  <nav
    aria-label="Menu utama"
    className="border-line bg-surface fixed inset-x-0 bottom-0 z-10 flex border-t px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:static md:gap-1 md:border-0 md:bg-transparent md:p-0"
  >
    {MENU.filter((item) => isAdmin || !("adminOnly" in item)).map(({ to, label, icon }) => (
      <NavLink
        key={to}
        to={to}
        end={to === "/"}
        className={({ isActive }) =>
          cn(
            "text-muted hover:text-ink flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-bold whitespace-nowrap transition-colors md:min-h-11 md:flex-row md:gap-2 md:px-3 md:text-sm",
            // Dengan lima menu, baris atas hanya muat tulisannya.
            isAdmin && "md:[&_svg]:hidden",
            isActive && "text-brand hover:text-brand md:bg-surface",
          )
        }
      >
        <Icon name={icon} /> {label}
      </NavLink>
    ))}
  </nav>
);
