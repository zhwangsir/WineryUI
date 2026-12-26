#!/usr/bin/env node
// 原子构建：先在 showcase/.dist-next 生成并校验完整产物，再整体替换 showcase/dist。
// 旧流程是「先删空 dist，再慢慢生成」，构建中任何中断、失败或恰好被访问，
// 都会留下只有 HTML 壳、没有 JS/CSS 的站点（页面大面积空白）。
import { spawnSync } from 'node:child_process';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyDist } from './verify-dist.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const showcase = join(root, 'showcase');
const dist = join(showcase, 'dist');
const next = join(showcase, '.dist-next');
const prev = join(showcase, '.dist-prev');
const viteBin = join(root, 'node_modules', 'vite', 'bin', 'vite.js');

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// NAS / SMB 挂载上删除与改名偶发 ENOTEMPTY / EBUSY，统一带重试。
async function withRetry(action, { attempts = 10, delay = 500 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return { ok: true, value: action() };
    } catch (error) {
      lastError = error;
      await sleep(delay);
    }
  }
  return { ok: false, error: lastError };
}

async function removeDir(target) {
  if (!existsSync(target)) return true;
  const result = await withRetry(() => rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
  if (!result.ok) console.error(`清理 ${target} 失败：${result.error.message}`);
  return result.ok;
}

async function renameDir(from, to) {
  if (!existsSync(from)) return true;
  const result = await withRetry(() => renameSync(from, to));
  if (!result.ok) console.error(`改名 ${from} -> ${to} 失败：${result.error.message}`);
  return result.ok;
}

function run(label, args) {
  console.log('\n▶ ' + label);
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw new Error(`${label} 无法启动：${result.error.message}`);
  if (result.status !== 0) throw new Error(`${label} 失败（退出码 ${result.status}）`);
}

async function main() {
  if (!existsSync(viteBin)) throw new Error('找不到 vite，请先安装依赖（npm install）');

  await removeDir(next);
  await removeDir(prev);

  run('生成变更日志 RSS', ['scripts/build-changelog-feed.mjs']);
  run('生成文档清单', ['scripts/build-docs-manifest.mjs']);
  run('生成 AI 索引', ['scripts/build-ai-index.mjs']);
  run('构建站点（临时目录）', [viteBin, 'build', '--outDir', next]);

  const verified = verifyDist(next);
  if (!verified.ok) {
    console.error('\n产物校验未通过，保留现有 showcase/dist 不变：');
    for (const problem of verified.problems) console.error('  - ' + problem);
    process.exitCode = 1;
    return;
  }
  console.log(`\n产物校验通过：${verified.checked.pages} 个入口页面 / ${verified.checked.refs} 个本地资源引用`);

  if (!existsSync(next)) {
    console.error('临时产物目录不存在，已中止；现有站点保持不变。');
    process.exitCode = 1;
    return;
  }

  const hadDist = existsSync(dist);
  if (hadDist && !(await renameDir(dist, prev))) {
    console.error('无法移开旧 dist，已中止；现有站点保持不变。');
    process.exitCode = 1;
    return;
  }
  if (!(await renameDir(next, dist))) {
    if (hadDist) await renameDir(prev, dist); // 回滚，旧站点继续可用
    console.error('替换 dist 失败，已回滚到旧版本。');
    process.exitCode = 1;
    return;
  }
  if (hadDist && !(await removeDir(prev))) {
    console.warn('旧产物 showcase/.dist-prev 未能清理，可稍后手动删除。');
  }
  console.log('✓ showcase/dist 已整体替换（原子）');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
