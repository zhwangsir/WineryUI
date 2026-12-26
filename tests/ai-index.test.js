// @vitest-environment node
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);
import { aiPublicFiles, aiPublicAssetsPlugin } from '../scripts/ai-public-assets.mjs';
import { JSDOM } from 'jsdom';
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const moduleUrl = process.env.WINERY_AI_INDEX_MODULE ? pathToFileURL(process.env.WINERY_AI_INDEX_MODULE).href : new URL('../scripts/build-ai-index.mjs', import.meta.url).href;
// Use the real Node boundary: Vite's module loader does not resolve newly created external fixture modules.
async function generateAiIndex(options) {
  const code = `const { generateAiIndex } = await import(${JSON.stringify(moduleUrl)}); console.log(JSON.stringify(await generateAiIndex(${JSON.stringify(options)})));`;
  // 异步等待子进程：避免在 NAS 上 execFileSync 阻塞 worker 事件循环超过 60s，
  // 导致主线程 [vitest-worker]: Timeout calling "onTaskUpdate"。
  const { stdout } = await execFileAsync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  return JSON.parse(stdout);
}
const roots = [];
const read = (root, path) => readFileSync(join(root, path), 'utf8');
const json = (root, path) => JSON.parse(read(root, path));
const put = (root, path, value) => writeFileSync(join(root, path), JSON.stringify(value, null, 2) + '\n');
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'winery-ai-check-'));
  roots.push(root);
  const paths = new Set(json(repo, 'docs/ai/index.json').sources.map(item => item.path));
  // 契约包按目录发现，fixture 必须带上全部包，否则新批次的契约在隔离环境里不可见。
  for (const name of readdirSync(join(repo, 'docs/ai/contracts'))) {
    const path = `docs/ai/contracts/${name}`;
    paths.add(path);
    Object.keys(json(repo, path).reviewedSourceHashes ?? {}).forEach(p => paths.add(p));
  }
  ['docs/ai/contract-schema.json', 'docs/ai/verification.json', 'docs/ai/README.md', 'llms.txt'].forEach(p => paths.add(p));
  for (const path of paths) { mkdirSync(dirname(join(root, path)), { recursive: true }); cpSync(join(repo, path), join(root, path)); }
  return root;
}
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

describe('公开AI目录的生成、镜像与失效边界', () => {
  // 1 | real static 404 -> published CSS -> dev middleware/build emission | /src dependencies fall back to HTML.
  it('404样式依赖在开发和生产发布层均为同源CSS且进入公开来源', () => {
    const window = new JSDOM(read(repo, 'showcase/public/404.html')).window;
    try {
      const hrefs = [...window.document.querySelectorAll('link[rel="stylesheet"]')].map(link => link.getAttribute('href'));
      expect(hrefs.length).toBeGreaterThan(0);
      const published = aiPublicFiles();
      const emissions = [];
      aiPublicAssetsPlugin().generateBundle.call({ emitFile: value => emissions.push(value) });
      let middleware;
      aiPublicAssetsPlugin().configureServer({ middlewares: { use: value => { middleware = value; } } });
      const sourcePaths = new Set(json(repo, 'docs/ai/index.json').sources.map(item => item.path));
      expect(sourcePaths.has('showcase/public/404.html')).toBe(true);
      expect(sourcePaths.has('scripts/ai-public-assets.mjs')).toBe(true);
      const byteSources = ['tokens/dist/wineryui.css', 'showcase/src/showcase.css', 'showcase/src/sidebar.css'];
      expect(hrefs).toHaveLength(byteSources.length);
      for (const [index, href] of hrefs.entries()) {
        const key = href.slice(1), headers = {}, replies = [], errors = [];
        const expected = Buffer.from(read(repo, byteSources[index]));
        expect(published.get(key), `missing published stylesheet: ${href}`).toEqual(expected);
        expect(emissions.filter(item => item.fileName === key)).toHaveLength(1);
        expect(emissions.find(item => item.fileName === key).source).toEqual(expected);
        middleware({ url: href }, { setHeader: (name, value) => { headers[name] = value; }, end: body => replies.push(body) }, error => errors.push(error));
        expect(errors).toEqual([]);
        expect(headers['Content-Type']).toBe('text/css; charset=utf-8');
        expect(replies).toEqual([expected]);
        expect(sourcePaths.has(byteSources[index])).toBe(true);
      }
      const page = json(repo, 'docs/ai/index.json').entries.find(entry => entry.id === 'recipe.page.404');
      expect(page.productionSource).toBe('showcase/public/404.html');
      expect(page.status).toBe('page-inventory-only');
      for (const path of ['showcase/public/404.html', 'scripts/ai-public-assets.mjs', ...byteSources]) expect(page.sourceFiles).toContain(path);
    } finally { window.close(); }
  }, 90_000); // 公开来源已从 119 涨到 361 个，这个用例要真实读取全部镜像字节，NAS 挂载下需要更宽的窗口。
  // 2 | static 404 skip target and recovery links | missing #main or silently removed public links.
  it('404跳转目标真实存在并保留原公开恢复链接', () => {
    const window = new JSDOM(read(repo, 'showcase/public/404.html')).window;
    try {
      const document = window.document;
      expect(document.querySelector('a[href="#main"]')).not.toBeNull();
      const main = document.getElementById('main');
      expect(main?.tagName).toBe('MAIN');
      expect(main.getAttribute('tabindex')).toBe('-1');
      for (const href of ['/index.html', '/docs.html', '/motion.html', '/ecosystem.html', '/theme.html', '/vanilla.html']) expect(document.querySelector(`a[href="${href}"]`)).not.toBeNull();
    } finally { window.close(); }
  });

  it('拒绝过期来源且不污染已经生成的产物', async () => {
    const root = fixture();
    await generateAiIndex({ root });
    const before = read(root, 'docs/ai/index.json');
    const documentation = read(root, 'docs/ai/react-core.md');
    writeFileSync(join(root, 'components/react/button.jsx'), read(root, 'components/react/button.jsx') + '\n// changed after review\n');
    await expect(generateAiIndex({ root })).rejects.toThrow('Contract source changed');
    expect(read(root, 'docs/ai/index.json')).toBe(before);
    expect(read(root, 'docs/ai/react-core.md')).toBe(documentation);
  }, 30_000);
  it('确定性派生并按实际双端契约而非组件名字计算状态', async () => {
    const root = fixture();
    const first = await generateAiIndex({ root });
    const second = await generateAiIndex({ root, check: true });
    expect(second.index).toEqual(first.index);
    const path = 'docs/ai/contracts/vue-core.json';
    const bundle = json(root, path);
    bundle.entries = bundle.entries.filter(e => e.id !== 'component.button');
    put(root, path, bundle);
    await expect(generateAiIndex({ root })).rejects.toThrow('Missing composition contract');
    const compositionPath = 'docs/ai/generated-compositions.json';
    const composition = json(root, compositionPath);
    composition.entries = composition.entries.filter(entry => entry.platform !== 'vue');
    put(root, compositionPath, composition);
    const changed = await generateAiIndex({ root });
    expect(changed.index.entries.find(e => e.id === 'component.button').status).toBe('partial-contract');
    expect(changed.index.entries.find(e => e.id === 'component.modal').status).toBe('contract-reviewed');
    expect(changed.index.revision).not.toBe(first.index.revision);
  }, 30_000);
  it('保留全部目录、完整契约链接与Vue同源镜像', async () => {
    const root = fixture();
    const { index } = await generateAiIndex({ root });
    // 组件数跟随真实 registry，避免登记增长后断言再次失配。
    expect(index.counts.components).toBe(json(root, 'components/registry.json').items.length);
    // 动效目录 = motion-catalog.js + motion-extra.js，跟着真实目录走，避免新增动效后断言失配。
    const { MOTION_CATALOG } = await import(pathToFileURL(join(repo, 'showcase/src/motion-catalog.js')).href);
    const { MOTION_CATALOG: MOTION_EXTRA } = await import(pathToFileURL(join(repo, 'showcase/src/motion-extra.js')).href);
    expect(index.counts.motionCatalog).toBe(MOTION_CATALOG.length + MOTION_EXTRA.length);
    // effects.json 的 8 条 + batch-c-effects.json 的 7 条。
    expect(index.entries.filter(e => e.kind === 'effect' && e.status === 'contract-reviewed')).toHaveLength(15);
    for (const entry of index.entries) {
      for (const ref of entry.contracts || []) {
        const suffix = ['vanilla', 'flutter'].includes(ref.platform) ? `-${ref.platform}` : '';
        expect(read(root, ref.documentation.replace(/^ai\//, 'docs/ai/'))).toContain(`id="${ref.id.replaceAll('.', '-')}${suffix}"`);
      }
      for (const example of entry.examples || []) if (example.platform === 'vue') expect(read(root, example.snippet)).toBe(read(root, example.sourcePath));
    }
    const modal = index.entries.find(e => e.id === 'component.modal');
    expect(modal.platforms.vanilla).toBe('unsupported');
    expect(modal.platforms.flutter).toBe('source-present-unverified');
  }, 30_000);
  it('开发与生产公开同一字节且过期镜像不会部分emit', async () => {
    const root = fixture();
    await generateAiIndex({ root });
    const published = aiPublicFiles({ root });
    expect(published.get('ai/index.json').toString()).toBe(read(root, 'docs/ai/index.json'));
    expect(published.get('ai/source/components/react/button.jsx').toString()).toBe(read(root, 'components/react/button.jsx'));
    writeFileSync(join(root, 'components/react/button.jsx'), '// deliberately stale');
    const emissions = [];
    expect(() => aiPublicAssetsPlugin({ root }).generateBundle.call({ emitFile: value => emissions.push(value) })).toThrow('AI source mirror is stale');
    expect(emissions).toEqual([]);
  }, 30_000);
  it('拒绝源路径越界且未知公开URL交给后续路由', async () => {
    const root = fixture();
    await generateAiIndex({ root });
    let middleware;
    aiPublicAssetsPlugin({ root }).configureServer({ middlewares: { use: value => { middleware = value; } } });
    let continued = 0;
    middleware({ url: '/ai/not-registered-secret.txt' }, { end: () => { throw new Error('unexpected response'); } }, () => { continued++; });
    expect(continued).toBe(1);
    const index = json(root, 'docs/ai/index.json');
    index.sources.unshift({ path: '../outside.txt', sha256: '' });
    put(root, 'docs/ai/index.json', index);
    expect(() => aiPublicFiles({ root })).toThrow('repository-relative');
  }, 30_000);
  it('token重生成保持当前运行CSS及兼容尾部，重复执行不漂移', async () => {
    const root = fixture();
    cpSync(join(repo, 'tokens'), join(root, 'tokens'), { recursive: true });
    mkdirSync(join(root, 'scripts'), { recursive: true });
    cpSync(join(repo, 'scripts/build-tokens.mjs'), join(root, 'scripts/build-tokens.mjs'));
    const original = read(repo, 'tokens/dist/wineryui.css');
    for (let i = 0; i < 2; i++) {
      await execFileAsync(process.execPath, [join(root, 'scripts/build-tokens.mjs')], { cwd: root, encoding: 'utf8' });
      const result = read(root, 'tokens/dist/wineryui.css');
      expect(result).toBe(original);
      expect(result.endsWith(read(root, 'tokens/compatibility.css'))).toBe(true);
      expect(result).toContain('prefers-reduced-motion');
    }
  }, 90_000);
});
