#!/usr/bin/env node
// 选型索引：registry + manifest + 契约 + 语义种子 → docs/ai/selection-index.json
// 让代理像挑模板一样挑组件（场合 / 语气 / 视觉重量 / 不适用场景），而不是只查 API。
// 用法：node scripts/build-selection-index.mjs [--check]
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const stringify = (value) => JSON.stringify(value, null, 2) + "\n";

export function buildSelectionIndex({ check = false, root = defaultRoot } = {}) {
  const read = (path) => readFileSync(join(root, path), "utf8");
  const json = (path) => JSON.parse(read(path));
  const registry = json("components/registry.json");
  const manifest = json("docs/manifest.json");
  const seeds = json("docs/ai/selection-seeds.json");
  const contractDir = join(root, "docs", "ai", "contracts");
  const contracts = existsSync(contractDir)
    ? readdirSync(contractDir)
        .filter((file) => file.endsWith(".json"))
        .flatMap((file) => {
          const bundle = json(`docs/ai/contracts/${file}`);
          return (bundle.entries ?? []).map((entry) => ({
            ...entry,
            platform: entry.framework || entry.platform || bundle.platform,
          }));
        })
        .filter((entry) => entry.platform === "react" || entry.platform === "vue")
    : [];

  const entries = registry.items.map((item) => {
    const reactFile = item.files.find((file) => /^components\/react\/.*\.jsx$/.test(file.path))?.path;
    const name = reactFile ? basename(reactFile, ".jsx") : item.name;
    const doc = manifest.components.find((component) => component.name === name);
    const category = doc?.category ?? "其他";
    const override = seeds.overrides[name];
    const fallback = seeds.categoryDefaults[category] ?? { occasion: [], tone: [], visualWeight: "medium", notFor: [] };
    const semantic = override ?? fallback;
    const id = `component.${name}`;
    const refs = contracts.filter((entry) => entry.id === id);
    const platforms = new Set(refs.map((entry) => entry.platform ?? entry.framework));
    const vuePath = `components/vue/${name}.vue`;
    return {
      id,
      name,
      registryName: item.name,
      title: item.title || doc?.title || name,
      category,
      description: item.description || doc?.description || "",
      occasion: semantic.occasion,
      tone: semantic.tone,
      visualWeight: semantic.visualWeight,
      notFor: semantic.notFor,
      derived: !override,
      contractStatus: platforms.has("react") && platforms.has("vue")
        ? "contract-reviewed"
        : refs.length
          ? "partial-contract"
          : "legacy-awaiting-contract",
      useWhen: [...new Set(refs.flatMap((entry) => entry.useWhen ?? []))],
      avoidWhen: [...new Set(refs.flatMap((entry) => entry.avoidWhen ?? []))],
      platforms: {
        react: reactFile ? "source-present" : "unsupported",
        vue: existsSync(join(root, vuePath)) ? "source-present" : "unsupported",
      },
    };
  });

  const doc = {
    schemaVersion: 1,
    generator: "scripts/build-selection-index.mjs；语义字段来自 docs/ai/selection-seeds.json，API 事实来自 docs/ai/contracts/*.json 与 docs/manifest.json。",
    fields: {
      occasion: "适用场合（什么时候该用）",
      tone: "语气/风格标签",
      visualWeight: "视觉重量：low（文字/线条级）/ medium（常规控件）/ high（强视觉块）",
      notFor: "不适用场景；与 avoidWhen 互补，avoidWhen 来自契约",
      derived: "true 表示语义字段来自分类兜底，未经逐组件人工确认",
      contractStatus: "contract-reviewed（React+Vue 契约齐全）/ partial-contract / legacy-awaiting-contract",
    },
    count: entries.length,
    entries,
  };

  const target = join(root, "docs", "ai", "selection-index.json");
  const text = stringify(doc);
  if (check) {
    if (!existsSync(target) || readFileSync(target, "utf8") !== text) {
      throw new Error("docs/ai/selection-index.json 已过期；运行 node scripts/build-selection-index.mjs");
    }
    return { changed: false, count: entries.length };
  }
  const changed = !existsSync(target) || readFileSync(target, "utf8") !== text;
  if (changed) writeFileSync(target, text, "utf8");
  return { changed, count: entries.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const result = buildSelectionIndex({ check });
  console.log(check ? `selection-index 已是最新（${result.count} 项）` : `selection-index 已写入（${result.count} 项）`);
}
