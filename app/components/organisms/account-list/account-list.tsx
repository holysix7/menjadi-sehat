import { Card } from "@/components/atoms";
import type { AccountListProps } from "./account-list.props";
import { AccountRow } from "./account-row";

export const AccountList = ({ accounts, currentId }: AccountListProps) => (
  <Card aria-label="Daftar akun">
    <h2 className="text-xl font-extrabold tracking-tight">Daftar akun</h2>
    <ul className="divide-line mt-2 divide-y">
      {accounts.map((account) => (
        <AccountRow key={account.id} account={account} isCurrent={account.id === currentId} />
      ))}
    </ul>
  </Card>
);
