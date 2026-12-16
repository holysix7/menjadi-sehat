import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  buildDirectory: process.env.BUILD_DIR ?? "build",
  future: {
    unstable_optimizeDeps: true,
  },
} satisfies Config;
