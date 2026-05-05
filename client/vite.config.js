import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backend = "http://127.0.0.1:8000";
const apiProxy = { target: backend, changeOrigin: true };

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/auth": apiProxy,
      "/users": apiProxy,
      "/upload": apiProxy,
      "/feed": apiProxy,
      "/posts": apiProxy,
      "/health": apiProxy,
      "/docs": apiProxy,
      "/openapi.json": apiProxy,
    },
  },
});
