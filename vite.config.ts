import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command, mode }) => {
  if (command === "build") {
    const env = loadEnv(mode, process.cwd());
    const required = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"];
    const missing = required.filter((name) => !env[name]?.trim());

    if (missing.length) {
      throw new Error(`Missing Supabase environment variables: ${missing.join(", ")}`);
    }
  }

  return { plugins: [react(), tailwindcss()] };
});
