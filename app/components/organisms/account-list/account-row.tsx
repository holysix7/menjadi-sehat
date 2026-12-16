import { useEffect, useState } from "react";
import { Link, useFetcher } from "react-router";
import { Button, buttonVariants } from "@/components/atoms";
import { FormField, Notice } from "@/components/molecules";
import type { action } from "@/routes/admin";
import type { Account } from "./account-list.props";

interface AccountRowProps {
  account: Account;
  isCurrent: boolean;
}

export const AccountRow = ({ account, isCurrent }: AccountRowProps) => {
  const { Form, data, state } = useFetcher<typeof action>();
  const [isOpen, setIsOpen] = useState(false);
  const isSaving = state !== "idle";

  useEffect(() => {
    if (data?.ok) setIsOpen(false);
  }, [data]);

  return (
    <li className="py-4 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold break-words">
            {account.name}
            {account.isAdmin && <span className="text-brand ml-2 text-sm font-semibold">admin</span>}
          </p>
          <p className="text-muted text-sm break-all">{account.email}</p>
        </div>
        {isCurrent ? (
          <Link to="/profil" className={buttonVariants()}>
            Buka Profil
          </Link>
        ) : (
          <Button
            aria-expanded={isOpen}
            aria-label={isOpen ? "Batal" : `Ganti password ${account.name}`}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? "Batal" : "Ganti password"}
          </Button>
        )}
      </div>
      {/* Pesan berhasil tampil setelah formnya tertutup, pesan gagal selama formnya terbuka */}
      {data && !isSaving && data.ok !== isOpen && (
        <div className="mt-4 -mb-5">
          <Notice tone={data.ok ? "success" : "error"} message={data.message} />
        </div>
      )}
      {isOpen && (
        <Form method="post" className="mt-4 space-y-4">
          <input type="hidden" name="userId" value={account.id} />
          <FormField
            label={`Password baru untuk ${account.name}`}
            name="newPassword"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            minLength={8}
            maxLength={200}
            hint="Minimal 8 karakter. Akun ini akan dikeluarkan dari semua perangkatnya."
            required
          />
          <Button type="submit" name="intent" value="reset" variant="primary" size="lg" disabled={isSaving}>
            {isSaving ? "Menyimpan..." : "Simpan password"}
          </Button>
        </Form>
      )}
    </li>
  );
};
