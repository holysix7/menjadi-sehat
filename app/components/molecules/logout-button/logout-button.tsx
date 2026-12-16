import { Form } from "react-router";
import { Button, Icon } from "@/components/atoms";

// reloadDocument memuat ulang halaman penuh, supaya data akun ini hilang dari memori
// sebelum orang lain login di perangkat yang sama.
export const LogoutButton = () => (
  <Form method="post" action="/logout" reloadDocument>
    <Button type="submit">
      <Icon name="log-out" /> Keluar
    </Button>
  </Form>
);
