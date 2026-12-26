import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENTRY_PAGES, collectLocalRefs, verifyDist } from '../scripts/verify-dist.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(repo, path), 'utf8');

// 一份「页面齐全、引用齐全」的最小产物。
function completeDist() {
  const dir = mkdtempSync(join(tmpdir(), 'winery-dist-'));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'assets', 'app.js'), 'export default 1;');
  writeFileSync(join(dir, 'styles.css'), ':root{}');
  for (const page of ENTRY_PAGES) {
    writeFileSync(
      join(dir, page + '.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/styles.css" />' +
        '<link rel="icon" href="/favicon.svg" /></head>' +
        '<body><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>',
    );
  }
  writeFileSync(join(dir, 'favicon.svg'), '<svg />');
  return dir;
}

describe('产物校验（防止只有 HTML 壳的空白页）', () => {
  it('页面与资源齐全时通过', () => {
    const result = verifyDist(completeDist());
    expect(result.problems).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.checked.pages).toBe(ENTRY_PAGES.length);
  });

  it('被引用的脚本缺失时不通过，并指出页面与资源', () => {
    const dir = completeDist();
    rmSync(join(dir, 'assets', 'app.js'));
    const result = verifyDist(dir);
    expect(result.ok).toBe(false);
    expect(result.problems.join('\n')).toContain('index.html 引用的资源缺失：/assets/app.js');
  });

  it('缺少入口页面时不通过', () => {
    const dir = completeDist();
    rmSync(join(dir, 'docs.html'));
    const result = verifyDist(dir);
    expect(result.ok).toBe(false);
    expect(result.problems).toContain('缺少入口页面 docs.html');
  });

  it('目录不存在时返回失败而不是抛错', () => {
    const result = verifyDist(join(tmpdir(), 'winery-dist-missing-' + Date.now()));
    expect(result.ok).toBe(false);
    expect(result.problems[0]).toContain('产物目录不存在');
  });

  it('只收集同源本地引用', () => {
    const refs = collectLocalRefs(
      '<a href="#main">x</a><a href="https://example.com/a">y</a><img src="data:image/png;base64,AA" />' +
        '<link rel="stylesheet" href="/styles.css?v=2" /><script src="./assets/app.js"></script>',
    );
    expect(refs).toEqual(['/styles.css', './assets/app.js']);
  });
});

describe('构建与预览接线', () => {
  it('build 走原子构建脚本，旧的先删后建脚本已移除', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts.build).toBe('node scripts/build-site.mjs');
    expect(existsSync(join(repo, 'scripts/clean-dist.mjs'))).toBe(false);
  });

  it('构建脚本先校验临时产物再替换，且从不删除 dist', () => {
    const source = read('scripts/build-site.mjs');
    expect(source).toContain('verifyDist(next)');
    expect(source).toContain('renameDir(dist, prev)');
    expect(source).not.toContain('removeDir(dist)');
    expect(source).not.toContain('rmSync(dist');
  });

  it('预览启动前先校验产物', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts.preview.startsWith('node scripts/verify-dist.mjs')).toBe(true);
  });

  it('预览服务器在产物缺失时返回 503 提示而不是抛错', () => {
    expect(read('vite.config.js')).toContain('503');
  });
});

describe('变更日志 RSS 源', () => {
  it('changelog.html 声明的 /changelog.xml 真实存在且是合法 RSS', () => {
    expect(read('showcase/changelog.html')).toContain('/changelog.xml');
    const xml = read('showcase/public/changelog.xml');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0">');
    const items = xml.match(/<item>/g) || [];
    expect(items.length).toBeGreaterThan(0);
    expect(xml).toContain('<pubDate>');
    expect(xml).toContain('<title>Button 0.1.0</title>');
  });

  it('构建脚本会重新生成 RSS 源', () => {
    expect(read('scripts/build-site.mjs')).toContain('build-changelog-feed.mjs');
  });
});

describe('service worker 与页面兜底', () => {
  it('HTML 请求不再回退到缓存壳', () => {
    const sw = read('showcase/public/sw.js');
    expect(sw).not.toContain('caches.match(event.request)');
    expect(sw).toContain('status: 503');
  });

  it('每个带挂载点的页面都有未挂载提示', () => {
    const pages = ['ai-react', 'ai-vue', 'ai', 'changelog', 'docs', 'ecosystem', 'guide', 'index', 'motion', 'playground', 'theme', 'vue'];
    for (const page of pages) {
      const html = read(`showcase/${page}.html`);
      expect(html, page).toContain('页面资源未能加载');
    }
  });
});
