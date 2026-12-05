import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
const DEFAULT_CHAT_ID = "4d3bb91c-8f3a-4596-a023-0d2e7cbc3bd7"; // public Text organization ID
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: "chat-org-id",
      transformIndexHtml: (html) =>
        html.replace("__CHAT_ORG_ID__", loadEnv(mode, process.cwd(), "VITE_").VITE_TEXT_ORG_ID || DEFAULT_CHAT_ID),
    },
  ],
  clearScreen: false,
  build: {
    target: "es2019",
    cssMinify: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: { manualChunks: (id) => (id.includes("node_modules") ? "vendor" : undefined) },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        // one short line instead of a stack trace while the API is still starting
        configure: (proxy) => proxy.on("error", (e) => console.warn(`API not reachable (${e.code || e.message})`)),
      },
    },
  },
}));
