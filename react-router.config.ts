import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  buildDirectory: process.env.BUILD_DIR ?? "build",
  allowedActionOrigins: [process.env.VERCEL_PROJECT_PRODUCTION_URL ?? ""],
  future: {
    unstable_optimizeDeps: true,
  },
} satisfies Config;
