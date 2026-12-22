import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    allowedHosts: [
      "*"
    ],
    // In development the API runs on the backend port
    proxy: {
      "/api": "http://localhost:3003"
    }
  },
})