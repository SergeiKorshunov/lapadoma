import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    base: "/lapadoma/",
  },
  server: {
    host: "0.0.0.0", // доступ к сайту с других устройств в локальной сети и для проверки темы, обоев и портретов на телефоне
    port: 5173,
    strictPort: true, // рекомендуется, чтобы Vite не переключался на другой порт молча
    open: false,
  },
});
