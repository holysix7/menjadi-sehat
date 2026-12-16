import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { type ReactNode, useState } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import type { Route } from "./+types/root";
import { buttonVariants } from "./components/atoms";
import { createQueryClient } from "./lib/query";
import "./app.css";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#eaf6f1" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <script src="/theme.js" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      {/* Hanya muncul saat `pnpm dev`; otomatis hilang di build production */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="top-left" />
    </QueryClientProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center justify-items-center gap-4 p-6 text-center">
      <title>{isNotFound ? "Halaman nggak ada" : "Ada yang error"}</title>
      <h1 className="text-2xl font-extrabold tracking-tight">
        {isNotFound ? "Halaman ini nggak ada" : "Ada yang error"}
      </h1>
      <p className="text-muted">
        {isNotFound ? "Mungkin alamatnya salah ketik." : "Coba muat ulang. Checklist lo tetap tersimpan."}
      </p>
      <a href="/" className={buttonVariants()}>
        Ke hari ini
      </a>
    </main>
  );
}
