import { useLayoutEffect, useState } from "react";
import { applyTheme, readThemeChoice, saveThemeChoice, type ThemeChoice } from "@/lib/theme";
import { useNow } from "./use-now";

export function useTheme() {
  const hour = useNow().getHours();
  const [choice, setChoice] = useState(readThemeChoice);

  useLayoutEffect(() => applyTheme(choice, hour), [choice, hour]);

  return {
    choice,
    setChoice: (next: ThemeChoice) => {
      setChoice(next);
      saveThemeChoice(next);
    },
  };
}
