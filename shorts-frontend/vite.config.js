import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls so we don't need to hardcode the backend URL in dev
    proxy: {
      "/auth": "http://localhost:5000",
      "/videos": "http://localhost:5000",
      "/uploads": "http://localhost:5000",
    },
  },
});
