import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), vue()],
  server: { fs: { allow: [".."] }, port: 5198 },
  preview: { port: 5199 },
});
