import type { AuthLayoutProps } from "./auth-layout.props";

export const AuthLayout = ({ children }: AuthLayoutProps) => (
  <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-8">
    <p className="text-brand flex items-center justify-center gap-2 text-lg font-extrabold tracking-tight">
      <img src="/icon.svg" alt="" className="size-9" /> Menjadi Sehat
    </p>
    {children}
  </main>
);
