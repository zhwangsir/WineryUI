#!/usr/bin/env node
// 校验一份构建产物是否完整可访问：入口页面齐全，且每个页面引用的本地资源真实存在。
// 构建（替换 dist 之前）与预览（启动之前）共用同一套判定，
// 避免出现「HTML 壳在、JS/CSS 缺失」的大面积空白页。
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// vite.config.js 中 rollupOptions.input 的同一份清单。
export const ENTRY_PAGES = [
  'index', 'vanilla', 'vue', 'docs', 'theme', 'motion',
  'ecosystem', 'playground', 'guide', 'changelog', 'ai', 'ai-react', 'ai-vue',
];

const REF_PATTERN = /(?:src|href)\s*=\s*"([^"]+)"/g;

// 只保留同源、本地、真实需要落盘的引用。
export function collectLocalRefs(html) {
  const refs = new Set();
  for (const match of html.matchAll(REF_PATTERN)) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('data:') || raw.startsWith('mailto:') || raw.startsWith('javascript:')) continue;
    if (raw.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(raw)) continue; // 外部地址
    const path = raw.split('#')[0].split('?')[0];
    if (path) refs.add(path);
  }
  return [...refs];
}

export function verifyDist(dir) {
  const problems = [];
  const base = resolve(dir);
  let pages = 0;
  let refs = 0;
  if (!existsSync(base)) {
    return { ok: false, problems: [`产物目录不存在：${base}`], checked: { pages, refs } };
  }
  for (const page of ENTRY_PAGES) {
    const file = join(base, page + '.html');
    if (!existsSync(file)) {
      problems.push(`缺少入口页面 ${page}.html`);
      continue;
    }
    pages += 1;
    const html = readFileSync(file, 'utf8');
    for (const ref of collectLocalRefs(html)) {
      refs += 1;
      const target = ref.startsWith('/') ? join(base, ref.replace(/^\/+/, '')) : resolve(base, ref);
      if (target !== base && !target.startsWith(base + '/')) {
        problems.push(`${page}.html 引用了产物目录之外的资源：${ref}`);
        continue;
      }
      if (!existsSync(target)) problems.push(`${page}.html 引用的资源缺失：${ref}`);
    }
  }
  return { ok: problems.length === 0, problems, checked: { pages, refs } };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] || join(defaultRoot, 'showcase', 'dist'));
  const result = verifyDist(dir);
  if (!result.ok) {
    console.error(`产物校验未通过（${dir}）：`);
    for (const problem of result.problems) console.error('  - ' + problem);
    console.error('请重新执行 npm run build；预览服务不会在产物不完整时启动。');
    process.exit(1);
  }
  console.log(`产物校验通过：${result.checked.pages} 个入口页面 / ${result.checked.refs} 个本地资源引用`);
}
