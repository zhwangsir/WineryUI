// Publish the same reviewed resources in dev and production, never an unverified source copy.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Static public HTML is not transformed by Vite. Publish existing CSS bytes at
// stable stylesheet URLs in both dev and dist, after the same source-hash gate.
const publicStylesheets = {
  'styles/wineryui.css': 'tokens/dist/wineryui.css',
  'styles/showcase.css': 'showcase/src/showcase.css',
  'styles/sidebar.css': 'showcase/src/sidebar.css',
};
function collect(dir, prefix, result) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.isSymbolicLink()) continue;
    const path = join(dir, item.name);
    const key = `${prefix}/${item.name}`;
    if (item.isDirectory()) collect(path, key, result);
    else result.set(key, readFileSync(path));
  }
}
export function aiPublicFiles({ root = defaultRoot } = {}) {
  const files = new Map([['llms.txt', readFileSync(join(root, 'llms.txt'))]]);
  collect(join(root, 'docs/ai'), 'ai', files);
  const index = JSON.parse(readFileSync(join(root, 'docs/ai/index.json'), 'utf8'));
  for (const source of index.sources) {
    if (typeof source.path !== 'string' || source.path.startsWith('/') || source.path.includes('\\') || source.path.split('/').includes('..')) throw new Error('AI source path must remain repository-relative');
    const bytes = readFileSync(join(root, source.path));
    if (createHash('sha256').update(bytes).digest('hex') !== source.sha256) throw new Error(`AI source mirror is stale: ${source.path}`);
    files.set(`ai/source/${source.path}`, bytes); // Compatibility alias; extension-specific server MIME may vary.
    files.set(`ai/source/${source.path}.txt`, bytes); // Canonical text/plain source mirror on static servers.
  }
  for (const [url, source] of Object.entries(publicStylesheets)) {
    const bytes = files.get(`ai/source/${source}.txt`);
    if (!bytes) throw new Error(`Public stylesheet source is not indexed: ${source}`);
    files.set(url, bytes);
  }
  return files;
}
export function aiPublicAssetsPlugin(options = {}) {
  return {
    name: 'winery-ai-public-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        let key;
        try { key = decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, ''); } catch { return next(); }
        const isStylesheet = Object.hasOwn(publicStylesheets, key);
        if (!isStylesheet && key !== 'llms.txt' && !key.startsWith('ai/')) return next();
        try {
          const file = aiPublicFiles(options).get(key);
          if (!file) return next();
          res.setHeader('Content-Type', isStylesheet ? 'text/css; charset=utf-8' : extname(key) === '.json' ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8');
          res.end(file);
        } catch (error) { next(error); }
      });
    },
    generateBundle() {
      for (const [fileName, source] of aiPublicFiles(options)) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}
