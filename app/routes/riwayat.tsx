import { MonthHistory } from "@/components/organisms";
import { useAppContext } from "@/hooks/use-app-context";

export const meta = () => [{ title: "Riwayat | Menjadi Sehat" }];

export default function Riwayat() {
  const { workout, today } = useAppContext();

  return <MonthHistory workout={workout} today={today} />;
}
