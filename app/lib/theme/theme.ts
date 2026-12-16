export type ThemeChoice = "otomatis" | "terang" | "malam";

export const THEME_KEY = "menjadi-sehat:tema";
const THEME_COLOR = { terang: "#eaf6f1", malam: "#14282c" };

export function readThemeChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "terang" || saved === "malam" ? saved : "otomatis";
  } catch {
    return "otomatis";
  }
}

export function saveThemeChoice(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Penyimpanan diblokir: pilihan tetap berlaku sampai halaman ditutup.
  }
}

// Aturan jamnya juga ada di public/theme.js, yang jalan sebelum React siap.
export function applyTheme(choice: ThemeChoice, hour: number) {
  const auto = hour >= 5 && hour < 18 ? "terang" : "malam";
  const theme = choice === "otomatis" ? auto : choice;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}
