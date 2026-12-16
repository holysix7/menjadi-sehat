import { useFetcher } from "react-router";
import { Button, Card } from "@/components/atoms";
import { FormField, Notice } from "@/components/molecules";
import type { action } from "@/routes/profil";
import type { ProfileFormProps } from "./profile-form.props";

export const ProfileForm = ({ name, email }: ProfileFormProps) => {
  const { Form, data, state } = useFetcher<typeof action>();
  const isSaving = state !== "idle";

  return (
    <Card aria-label="Data akun">
      <h2 className="mb-4 text-xl font-extrabold tracking-tight">Data akun</h2>
      {data && !isSaving && <Notice tone={data.ok ? "success" : "error"} message={data.message} />}
      <Form method="post" className="space-y-4">
        <FormField label="Nama" name="name" autoComplete="name" maxLength={60} defaultValue={name} required />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          defaultValue={email}
          hint="Dipakai untuk masuk."
          required
        />
        <Button type="submit" name="intent" value="profile" variant="primary" size="lg" disabled={isSaving}>
          {isSaving ? "Menyimpan..." : "Simpan"}
        </Button>
      </Form>
    </Card>
  );
};
