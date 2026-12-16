import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import { Button, Card } from "@/components/atoms";
import { FormField, Notice } from "@/components/molecules";
import type { action } from "@/routes/admin";

export const AccountForm = () => {
  const { Form, data, state } = useFetcher<typeof action>();
  const formRef = useRef<HTMLFormElement>(null);
  const isSaving = state !== "idle";

  useEffect(() => {
    if (data?.ok) formRef.current?.reset();
  }, [data]);

  return (
    <Card aria-label="Daftarkan akun baru">
      <h2 className="mb-4 text-xl font-extrabold tracking-tight">Daftarkan akun baru</h2>
      {data && !isSaving && <Notice tone={data.ok ? "success" : "error"} message={data.message} />}
      <Form ref={formRef} method="post" className="space-y-4">
        <FormField label="Nama" name="name" autoComplete="off" maxLength={60} required />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="off"
          maxLength={200}
          hint="Dipakai untuk masuk."
          required
        />
        {/* Sengaja terlihat, karena password ini harus diberitahukan ke pemilik akunnya */}
        <FormField
          label="Password awal"
          name="password"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          minLength={8}
          maxLength={200}
          hint="Minimal 8 karakter. Beri tahu pemilik akunnya, lalu minta diganti lewat Profil."
          required
        />
        <Button type="submit" name="intent" value="create" variant="primary" size="lg" disabled={isSaving}>
          {isSaving ? "Menyimpan..." : "Daftarkan"}
        </Button>
      </Form>
    </Card>
  );
};
