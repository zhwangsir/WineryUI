import { fileURLToPath, URL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { aiPublicAssetsPlugin } from './scripts/ai-public-assets.mjs';

// One root toolchain and framework instance for every local entry.
const root = fileURLToPath(new URL('./showcase', import.meta.url));
const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));
const distDir = fromRoot('./showcase/dist');

// Serve 404.html with a 404 status for routes that have no matching file.
const notFoundPlugin = {
  name: 'wineryui-404',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = (req.url || '/').split('?')[0];
      const filePath = join(distDir, url);
      if (existsSync(filePath)) {
        next();
        return;
      }
      const fallback = join(distDir, '404.html');
      // 产物缺失时给出明确提示，而不是抛错或返回只有 HTML 壳的空白页。
      if (!existsSync(fallback)) {
        res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('站点产物不完整或尚未构建，请先执行 npm run build。\n');
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(readFileSync(fallback, 'utf-8'));
    });
  },
};

export default defineConfig({
  root,
  appType: 'mpa',
  plugins: [react(), vue(), aiPublicAssetsPlugin(), notFoundPlugin],
  resolve: {
    dedupe: ['react', 'react-dom', 'vue'],
    alias: {
      react: fromRoot('./node_modules/react'),
      'react-dom': fromRoot('./node_modules/react-dom'),
      vue: fromRoot('./node_modules/vue'),
    },
  },
  build: {
    // scripts/build-site.mjs 先在 showcase/.dist-next 构建并校验，再整体替换 showcase/dist，
    // 所以这里不能让 vite 自己清空输出目录（那会留下半成品站点）。
    emptyOutDir: false,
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
