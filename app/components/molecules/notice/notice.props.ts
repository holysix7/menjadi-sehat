import type { ReactNode } from "react";

export interface NoticeProps {
  message: string;
  tone?: "error" | "success";
  action?: ReactNode;
}
