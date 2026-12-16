import { ThemeToggle } from "@/components/molecules";
import { MainNav } from "@/components/organisms";
import type { AppLayoutProps } from "./app-layout.props";

export const AppLayout = ({ userName, isAdmin, children }: AppLayoutProps) => (
  <div className="mx-auto min-h-dvh max-w-3xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28 sm:px-6 md:pb-12">
    <div className="mb-6 flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-2">
        <img src="/icon.svg" alt="" className="size-9" />
        <div className="min-w-0 leading-tight">
          <p className="text-brand font-extrabold tracking-tight whitespace-nowrap">Menjadi Sehat</p>
          <p className="text-muted max-w-40 truncate text-sm font-semibold">{userName}</p>
        </div>
      </div>
      <MainNav isAdmin={isAdmin} />
      <ThemeToggle />
    </div>
    <main>{children}</main>
  </div>
);
