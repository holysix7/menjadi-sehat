import { Button, Icon } from "@/components/atoms";
import { useTheme } from "@/hooks/use-theme";

const THEMES = {
  otomatis: { label: "Otomatis", icon: "sun-moon", next: "terang" },
  terang: { label: "Terang", icon: "sun", next: "malam" },
  malam: { label: "Malam", icon: "moon", next: "otomatis" },
} as const;

export const ThemeToggle = () => {
  const { choice, setChoice } = useTheme();
  const { label, icon, next } = THEMES[choice];

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Tampilan: ${label}. Ganti ke ${THEMES[next].label}`}
      onClick={() => setChoice(next)}
    >
      <Icon name={icon} />
    </Button>
  );
};
