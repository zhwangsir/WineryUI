import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { aiPublicAssetsPlugin } from './scripts/ai-public-assets.mjs';

// One root toolchain and framework instance for every local entry.
const root = fileURLToPath(new URL('./showcase', import.meta.url));
const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root,
  plugins: [react(), vue(), aiPublicAssetsPlugin()],
  resolve: {
    dedupe: ['react', 'react-dom', 'vue'],
    alias: {
      react: fromRoot('./node_modules/react'),
      'react-dom': fromRoot('./node_modules/react-dom'),
      vue: fromRoot('./node_modules/vue'),
    },
  },
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        ['index', 'vanilla', 'vue', 'docs', 'theme', 'motion', 'ecosystem', 'playground', 'guide', 'changelog', 'ai', 'ai-react', 'ai-vue']
          .map((page) => [page, `${root}/${page}.html`]),
      ),
    },
  },
  server: { fs: { allow: [fromRoot('.')] }, port: 5199 },
  preview: { port: 5199 },
});
