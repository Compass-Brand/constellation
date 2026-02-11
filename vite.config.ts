import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig(async () => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  clearScreen: false,
  server: {
    port: 5183,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 5184,
        }
      : undefined,
    watch: {
      ignored: [
        "**/src-tauri/**",
        "**/node_modules/**",
        "**/target/**",
        "**/.git/**",
        // NOTE: Don't ignore .worktrees here — when running from a worktree,
        // this pattern matches the project's own absolute path and breaks HMR.
        "**/dist/**",
        "**/.claude/**",
      ],
      usePolling: false,
      // Reduce file handle pressure on Windows
      interval: 1000,
    },
    fs: {
      strict: false,
    },
  },
}));
