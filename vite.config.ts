import { getIcons } from "@iconify/utils";
import { icons as lucide } from "@iconify-json/lucide";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { ICON_NAMES } from "./app/lib/icons/icons.const.ts";

export default defineConfig({
  plugins: [tailwindcss(), !process.env.VITEST && reactRouter()],
  resolve: { tsconfigPaths: true },
  define: { __ICONS__: JSON.stringify(getIcons(lucide, [...ICON_NAMES])) },
  server: { port: 5173, strictPort: true },
});
