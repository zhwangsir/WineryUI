import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), vue()],
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        vanilla: "vanilla.html",
        docs: "docs.html",
        theme: "theme.html",
        motion: "motion.html",
        ecosystem: "ecosystem.html",
        playground: "playground.html",
        guide: "guide.html",
        changelog: "changelog.html",
      },
    },
  },
  server: { fs: { allow: [".."] }, port: 5198 },
  preview: { port: 5199 },
});