import type { ReactNode } from "react";

export interface AppLayoutProps {
  userName: string;
  isAdmin: boolean;
  children: ReactNode;
}
