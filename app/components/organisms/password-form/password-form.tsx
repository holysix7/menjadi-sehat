import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import { Button, Card } from "@/components/atoms";
import { FormField, Notice } from "@/components/molecules";
import type { action } from "@/routes/profil";

export const PasswordForm = () => {
  const { Form, data, state } = useFetcher<typeof action>();
  const formRef = useRef<HTMLFormElement>(null);
  const isSaving = state !== "idle";

  useEffect(() => {
    if (data?.ok) formRef.current?.reset();
  }, [data]);

  return (
    <Card aria-label="Ganti password">
      <h2 className="text-xl font-extrabold tracking-tight">Ganti password</h2>
      <p className="text-muted mt-1 mb-4">Perangkat lain yang masih masuk ke akun ini akan dikeluarkan.</p>
      {data && !isSaving && <Notice tone={data.ok ? "success" : "error"} message={data.message} />}
      <Form ref={formRef} method="post" className="space-y-4">
        <FormField
          label="Password sekarang"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          maxLength={200}
          required
        />
        <FormField
          label="Password baru"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={200}
          hint="Minimal 8 karakter."
          required
        />
        <Button type="submit" name="intent" value="password" variant="primary" size="lg" disabled={isSaving}>
          {isSaving ? "Menyimpan..." : "Ganti password"}
        </Button>
      </Form>
    </Card>
  );
};
