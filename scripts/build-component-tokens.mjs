#!/usr/bin/env node
// 组件层令牌：由 components/css/*.css 派生 tokens/components/*.json（CSS 是唯一真源）。
// 记录每个组件的局部变量（--wui-*）与实际引用的语义令牌（--winery-*），并校验引用都在 tokens/dist 中定义。
// 用法：node scripts/build-component-tokens.mjs [--check]
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cssDir = join(root, "components", "css");
const outDir = join(root, "tokens", "components");

const pascal = (name) => name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");

function readCss(name) {
  const css = readFileSync(join(cssDir, name), "utf8");
  const localTokens = {};
  for (const match of css.matchAll(/^\s*(--wui-[a-z0-9-]+)\s*:\s*([^;]+);/gm)) {
    localTokens[match[1]] = match[2].trim();
  }
  const semanticTokens = [...new Set([...css.matchAll(/var\((--winery-[a-z0-9-]+)/g)].map((match) => match[1]))].sort();
  return { localTokens, semanticTokens };
}

export function buildComponentTokens({ check = false, repoRoot = root } = {}) {
  const cssRoot = join(repoRoot, "components", "css");
  const target = join(repoRoot, "tokens", "components");
  const tokenCss = readFileSync(join(repoRoot, "tokens", "dist", "wineryui.css"), "utf8");
  const defined = new Set([...tokenCss.matchAll(/^\s*(--winery-[a-z0-9-]+)\s*:/gm)].map((match) => match[1]));

  const names = readdirSync(cssRoot).filter((file) => file.endsWith(".css")).sort();
  const findings = [];
  const files = new Map();

  for (const file of names) {
    const name = basename(file, ".css");
    const { localTokens, semanticTokens } = readCss(file);
    for (const token of semanticTokens) {
      if (!defined.has(token)) findings.push({ rule: "unknown-token", message: `components/css/${file} 引用了未定义的 ${token}` });
    }
    files.set(
      `${name}.json`,
      JSON.stringify(
        {
          meta: {
            component: pascal(name),
            source: `components/css/${file}`,
            generatedBy: "scripts/build-component-tokens.mjs — 由 CSS 派生，不要手改",
          },
          localTokens,
          semanticTokens,
        },
        null,
        2,
      ) + "\n",
    );
  }

  if (check) {
    const existing = existsSync(target) ? readdirSync(target).filter((file) => file.endsWith(".json")) : [];
    for (const [file, text] of files) {
      if (!existsSync(join(target, file))) findings.push({ rule: "missing", message: `缺少 tokens/components/${file}` });
      else if (readFileSync(join(target, file), "utf8") !== text) findings.push({ rule: "stale", message: `tokens/components/${file} 与 CSS 不一致` });
    }
    for (const file of existing) {
      if (!files.has(file)) findings.push({ rule: "orphan", message: `tokens/components/${file} 没有对应 CSS` });
    }
    return { findings, count: files.size };
  }

  mkdirSync(target, { recursive: true });
  for (const file of existsSync(target) ? readdirSync(target).filter((name) => name.endsWith(".json")) : []) {
    if (!files.has(file)) rmSync(join(target, file));
  }
  for (const [file, text] of files) writeFileSync(join(target, file), text, "utf8");
  return { findings, count: files.size };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const { findings, count } = buildComponentTokens({ check });
  for (const finding of findings) console.error(`✗ [${finding.rule}] ${finding.message}`);
  if (findings.length) process.exit(1);
  console.log(check ? `组件令牌已是最新（${count} 个 CSS）` : `组件令牌已写入（${count} 个 CSS）`);
}
