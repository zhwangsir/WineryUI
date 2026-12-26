#!/usr/bin/env node
// DESIGN.md 离线结构校验：frontmatter 键、令牌引用存在性、章节顺序、@ 引用可解析、生成区块是否过期。
// 不联网；官方 linter 用 `npx @google/design.md lint DESIGN.md`（需要网络）。
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDesignMd, COLOR_ALIASES } from "./build-design-md.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ALLOWED_KEYS = new Set(["version", "name", "description", "omitted", "colors", "typography", "rounded", "spacing", "motion", "components"]);
const REQUIRED_KEYS = ["name", "colors", "typography", "rounded", "spacing", "motion"];
const SECTION_ORDER = [
  "Overview",
  "Colors",
  "Typography",
  "Layout",
  "Elevation & Depth",
  "Shapes",
  "Motion & Micro-interaction",
  "Voice & Content Strategy",
  "Components",
  "Do's and Don'ts",
];

export function checkDesignMd(repoRoot = root) {
  const findings = [];
  const designPath = join(repoRoot, "DESIGN.md");
  if (!existsSync(designPath)) return [{ rule: "missing-file", message: "DESIGN.md 不存在" }];
  const text = readFileSync(designPath, "utf8");

  if (!text.startsWith("---\n")) {
    findings.push({ rule: "frontmatter", message: "缺少 frontmatter 起始 ---" });
    return findings;
  }
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) {
    findings.push({ rule: "frontmatter", message: "frontmatter 未闭合" });
    return findings;
  }
  let frontmatter;
  try {
    frontmatter = JSON.parse(text.slice(4, end + 1));
  } catch (error) {
    findings.push({ rule: "frontmatter-json", message: "frontmatter 不是可解析的 JSON：" + error.message });
    return findings;
  }
  const body = text.slice(end + 5);

  for (const key of Object.keys(frontmatter)) {
    if (!ALLOWED_KEYS.has(key)) findings.push({ rule: "unknown-key", message: `未知顶层键 ${key}` });
  }
  for (const key of REQUIRED_KEYS) {
    if (!(key in frontmatter)) findings.push({ rule: "missing-key", message: `缺少顶层键 ${key}` });
  }

  const css = readFileSync(join(repoRoot, "tokens", "dist", "wineryui.css"), "utf8");
  const defined = new Set([...css.matchAll(/^\s*(--winery-[a-z0-9-]+)\s*:/gm)].map((match) => match[1]));
  const need = (name, context) => {
    if (!defined.has(name)) findings.push({ rule: "unknown-token", message: `${context} 引用了不存在的 ${name}` });
  };

  for (const name of Object.keys(frontmatter.colors ?? {})) {
    need(`--winery-${COLOR_ALIASES[name] ?? name}`, `colors.${name}`);
  }
  for (const role of Object.keys(frontmatter.typography ?? {})) {
    for (const suffix of ["size", "weight", "line-height", "tracking", "family"]) {
      need(`--winery-text-${role}-${suffix}`, `typography.${role}`);
    }
  }
  for (const name of Object.keys(frontmatter.rounded ?? {})) need(`--winery-radius-${name}`, `rounded.${name}`);
  for (const name of Object.keys(frontmatter.spacing ?? {})) need(`--winery-layout-${name}`, `spacing.${name}`);
  for (const name of Object.keys(frontmatter.motion ?? {})) {
    need(`--winery-motion-${name}-duration`, `motion.${name}`);
    need(`--winery-motion-${name}-easing`, `motion.${name}`);
  }

  // 段内必须至少有一个字母数字，避免把表格里的 `--winery-text-body-*` 前缀当成变量名。
  for (const name of new Set([...body.matchAll(/(--winery-[a-z0-9]+(?:-[a-z0-9]+)*)/g)].map((match) => match[1]))) {
    if (!defined.has(name)) findings.push({ rule: "unknown-token", message: `正文引用了不存在的 ${name}` });
  }

  const headings = [...body.matchAll(/^##\s+(.+)$/gm)].map((match) => match[1].trim());
  let cursor = -1;
  for (const section of SECTION_ORDER) {
    const index = headings.indexOf(section);
    if (index === -1) {
      findings.push({ rule: "missing-section", message: `缺少章节 ## ${section}` });
      continue;
    }
    if (index < cursor) findings.push({ rule: "section-order", message: `章节 ## ${section} 顺序不对` });
    cursor = Math.max(cursor, index);
  }
  const duplicates = [...new Set(headings.filter((heading, index) => headings.indexOf(heading) !== index))];
  if (duplicates.length) findings.push({ rule: "duplicate-section", message: `重复章节：${duplicates.join("、")}` });

  for (const match of body.matchAll(/`@([^\s`#]+\.[a-z0-9]+)(#[^\s`]*)?`/g)) {
    if (!existsSync(join(repoRoot, match[1]))) findings.push({ rule: "broken-ref", message: `@${match[1]} 不存在` });
  }

  try {
    buildDesignMd({ check: true, root: repoRoot });
  } catch (error) {
    findings.push({ rule: "stale", message: error.message });
  }

  return findings;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const findings = checkDesignMd();
  if (findings.length) {
    for (const finding of findings) console.error(`✗ [${finding.rule}] ${finding.message}`);
    process.exit(1);
  }
  console.log("DESIGN.md 结构校验通过");
}
