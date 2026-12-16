export interface Account {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface AccountListProps {
  accounts: Array<Account>;
  /** Akun yang sedang login. Password-nya diganti lewat Profil, bukan dari sini. */
  currentId: string;
}
