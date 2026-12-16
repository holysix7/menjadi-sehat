import { Link } from "react-router";
import { Icon } from "@/components/atoms";

export const AdminLink = () => (
  <Link
    to="/admin"
    className="bg-surface hover:bg-sunken flex items-center gap-4 rounded-2xl p-4 transition-colors sm:px-6"
  >
    <span className="bg-sunken text-brand grid size-11 shrink-0 place-items-center rounded-xl">
      <Icon name="users-round" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-bold">Kelola akun</span>
      <span className="text-muted block text-sm">Daftarkan akun baru atau ganti password yang lupa.</span>
    </span>
    <Icon name="chevron-right" />
  </Link>
);
