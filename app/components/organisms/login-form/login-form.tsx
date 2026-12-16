import { Form } from "react-router";
import { Button, Card } from "@/components/atoms";
import { FormField, Notice } from "@/components/molecules";
import type { LoginFormProps } from "./login-form.props";

export const LoginForm = ({ error, isSubmitting }: LoginFormProps) => (
  <Card>
    <h1 className="mb-5 text-2xl font-extrabold tracking-tight">Masuk</h1>
    {error && <Notice message={error} />}
    <Form method="post" className="space-y-4">
      <FormField label="Email" name="email" type="email" autoComplete="email" maxLength={200} required />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        maxLength={200}
        required
      />
      <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Memeriksa..." : "Masuk"}
      </Button>
    </Form>
  </Card>
);
