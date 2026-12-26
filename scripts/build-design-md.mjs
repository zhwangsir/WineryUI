#!/usr/bin/env node
// DESIGN.md 机器部分生成器：YAML frontmatter（JSON 形式，合法 YAML）+ 令牌表。
// 散文由人工维护；本脚本只重写 frontmatter 与 <!-- winery:generated:NAME:start/end --> 区块。
// 用法：node scripts/build-design-md.mjs [--check]
// 依赖：tokens/base.json 与 tokens/themes/*.json（与 scripts/build-tokens.mjs 同源）。
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_THEME = "editorial";
// DESIGN.md 规范要求有 primary 主色；本库语义色叫 accent，这里做显式别名而不是新增一个 CSS 变量。
export const COLOR_ALIASES = { primary: "accent" };
const DESIGN_PATH = join(root, "DESIGN.md");

const base = JSON.parse(readFileSync(join(root, "tokens", "base.json"), "utf8"));
const themeDir = join(root, "tokens", "themes");
const themes = readdirSync(themeDir)
  .filter((file) => file.endsWith(".json"))
  .sort()
  .map((file) => JSON.parse(readFileSync(join(themeDir, file), "utf8")));
const defaultTheme = themes.find((theme) => theme.meta.slug === DEFAULT_THEME);
if (!defaultTheme) throw new Error(`默认主题不存在：${DEFAULT_THEME}`);

function lookup(path) {
  let cur = base;
  for (const part of path.split(".")) {
    if (cur == null || typeof cur !== "object" || !(part in cur)) return undefined;
    cur = cur[part];
  }
  return cur;
}

function resolveValue(value) {
  if (typeof value === "string") {
    const match = value.match(/^\{([^}]+)\}$/);
    if (!match) return value;
    const resolved = lookup(match[1]);
    if (resolved === undefined) throw new Error("未解析的令牌引用：" + value);
    return resolveValue(resolved);
  }
  if (Array.isArray(value)) return value.map(resolveValue);
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, inner] of Object.entries(value)) out[key] = resolveValue(inner);
    return out;
  }
  return value;
}

// DESIGN.md 的 Dimension 必须带 px/em/rem 单位；主题里的 "0" 等价于 0em。
function dimension(value) {
  const text = String(value);
  if (/^-?\d*\.?\d+(px|em|rem)$/.test(text)) return text;
  if (Number(text) === 0) return "0em";
  throw new Error(`不是合法 dimension：${text}`);
}

function familyStack(family, semantic) {
  if (family === "serif") return semantic.typography["font-display"];
  if (family === "mono") return base.typography.font.mono;
  return semantic.typography["font-body"];
}

function buildFrontmatter(theme) {
  const semantic = theme.semantic;
  const colors = {};
  for (const [alias, target] of Object.entries(COLOR_ALIASES)) {
    if (!semantic.color[target]) throw new Error("别名目标不存在：" + target);
    colors[alias] = resolveValue(semantic.color[target]);
  }
  for (const [name, value] of Object.entries(semantic.color)) colors[name] = resolveValue(value);
  const typography = {};
  for (const [role, spec] of Object.entries(semantic.typography)) {
    if (role.startsWith("font-") || typeof spec !== "object") continue;
    typography[role] = {
      fontFamily: familyStack(spec.family, semantic),
      fontSize: resolveValue(spec.size),
      fontWeight: resolveValue(spec.weight),
      lineHeight: resolveValue(spec.lineHeight),
      letterSpacing: dimension(resolveValue(spec.tracking)),
    };
  }
  const rounded = {};
  for (const [name, value] of Object.entries(semantic.radius)) rounded[name] = resolveValue(value);
  const spacing = {};
  for (const [name, value] of Object.entries(semantic.spacing)) spacing[name] = resolveValue(value);
  const motion = {};
  for (const [name, value] of Object.entries(semantic.motion)) {
    motion[name] = { duration: resolveValue(value.duration), timingFunction: resolveValue(value.easing) };
  }
  return {
    version: "alpha",
    name: "WineryUI",
    description: `Product Studio 设计系统；默认主题 ${theme.meta.slug}（${theme.meta.name} v${theme.meta.version}）。全部数值由 tokens/base.json 与 tokens/themes/*.json 生成，组件只引用 tokens/dist/wineryui.css 中的 --winery-* 变量。`,
    colors,
    typography,
    rounded,
    spacing,
    motion,
    omitted: [
      {
        section: "components",
        reason: "组件级真相源是 docs/ai/contracts/*.json（带源码指纹门禁），frontmatter 不重复声明组件配方，避免第二处真相源。",
      },
    ],
  };
}

const table = (head, rows) =>
  ["| " + head.join(" | ") + " |", "|" + head.map(() => "---").join("|") + "|", ...rows.map((row) => "| " + row.join(" | ") + " |")].join("\n");

function buildBlocks() {
  const semantic = defaultTheme.semantic;
  const blocks = {};

  blocks.themes = table(
    ["slug", "名称", "明暗", "版本", "定位"],
    themes.map((theme) => [
      `\`${theme.meta.slug}\``,
      theme.meta.name,
      theme.meta.theme === "dark" ? "深色" : "浅色",
      theme.meta.version,
      theme.meta.description,
    ]),
  );

  const aliasRows = Object.entries(COLOR_ALIASES).map(([alias, target]) => [
    `\`${alias}\`（别名）`,
    `\`--winery-${target}\``,
    `\`${resolveValue(semantic.color[target])}\``,
  ]);
  blocks.colors = table(
    ["语义令牌", "CSS 变量", `默认主题（${DEFAULT_THEME}）值`],
    [
      ...aliasRows,
      ...Object.entries(semantic.color).map(([name, value]) => [
        `\`${name}\``,
        `\`--winery-${name}\``,
        `\`${resolveValue(value)}\``,
      ]),
    ],
  );

  blocks.typography = table(
    ["角色", "CSS 变量前缀", "字体", "字号", "字重", "行高", "字距"],
    Object.entries(semantic.typography)
      .filter(([role, spec]) => !role.startsWith("font-") && typeof spec === "object")
      .map(([role, spec]) => [
        `\`${role}\``,
        ["size", "weight", "line-height", "tracking", "family"].map((suffix) => `\`--winery-text-${role}-${suffix}\``).join("、"),
        "系统无衬线",
        `\`${resolveValue(spec.size)}\``,
        `\`${resolveValue(spec.weight)}\``,
        `\`${resolveValue(spec.lineHeight)}\``,
        `\`${dimension(resolveValue(spec.tracking))}\``,
      ]),
  );

  blocks.spacing = table(
    ["语义间距", "CSS 变量", "值"],
    Object.entries(semantic.spacing).map(([name, value]) => [`\`${name}\``, `\`--winery-layout-${name}\``, `\`${resolveValue(value)}\``]),
  );

  blocks.spacingScale = table(
    ["原语档位", "值"],
    Object.entries(base.spacing).map(([step, value]) => [`\`spacing.${step}\``, `\`${value}\``]),
  );

  blocks.rounded = table(
    ["圆角档位", "CSS 变量", "值"],
    Object.entries(semantic.radius).map(([name, value]) => [`\`${name}\``, `\`--winery-radius-${name}\``, `\`${resolveValue(value)}\``]),
  );

  blocks.shadow = table(
    ["阴影档位", "CSS 变量", "值"],
    Object.entries(semantic.shadow).map(([name, value]) => [`\`${name}\``, `\`--winery-shadow-${name}\``, `\`${resolveValue(value)}\``]),
  );

  blocks.motion = table(
    ["动效档位", "时长变量", "时长", "缓动变量", "缓动"],
    Object.entries(semantic.motion).map(([name, value]) => [
      `\`${name}\``,
      `\`--winery-motion-${name}-duration\``,
      `\`${resolveValue(value.duration)}\``,
      `\`--winery-motion-${name}-easing\``,
      `\`${resolveValue(value.easing)}\``,
    ]),
  );

  const allNames = [];
  for (const [name] of Object.entries(semantic.color)) allNames.push(`--winery-${name}`);
  allNames.push("--winery-font-display", "--winery-font-body");
  for (const [role, spec] of Object.entries(semantic.typography)) {
    if (role.startsWith("font-") || typeof spec !== "object") continue;
    for (const suffix of ["size", "weight", "line-height", "tracking", "family"]) allNames.push(`--winery-text-${role}-${suffix}`);
  }
  for (const [name] of Object.entries(semantic.spacing)) allNames.push(`--winery-layout-${name}`);
  for (const [name] of Object.entries(semantic.radius)) allNames.push(`--winery-radius-${name}`);
  for (const [name] of Object.entries(semantic.shadow)) allNames.push(`--winery-shadow-${name}`);
  for (const [name] of Object.entries(semantic.motion)) {
    allNames.push(`--winery-motion-${name}-duration`, `--winery-motion-${name}-easing`);
  }
  blocks.tokenCount = `共 ${allNames.length} 个变量名，5 个主题各自定义同一组名字；组件 CSS 只能引用这些名字。`;
  blocks.tokenNames = allNames.map((name) => `\`${name}\``).join("、");

  return blocks;
}

function renderFrontmatter(frontmatter) {
  return "---\n" + JSON.stringify(frontmatter, null, 2) + "\n---\n";
}

function applyToDocument(text, frontmatter, blocks) {
  let next = text;
  if (next.startsWith("---\n")) {
    const end = next.indexOf("\n---\n", 4);
    if (end === -1) throw new Error("DESIGN.md frontmatter 未闭合");
    next = renderFrontmatter(frontmatter) + next.slice(end + 5);
  } else {
    next = renderFrontmatter(frontmatter) + "\n" + next;
  }
  for (const [name, body] of Object.entries(blocks)) {
    const pattern = new RegExp(`(<!-- winery:generated:${name}:start -->)[\\s\\S]*?(<!-- winery:generated:${name}:end -->)`);
    if (!pattern.test(next)) throw new Error(`DESIGN.md 缺少生成区块标记：${name}`);
    next = next.replace(pattern, `$1\n\n${body}\n\n$2`);
  }
  return next;
}

export function buildDesignMd({ check = false, root: repoRoot = root } = {}) {
  const designPath = repoRoot === root ? DESIGN_PATH : join(repoRoot, "DESIGN.md");
  if (!existsSync(designPath)) throw new Error("DESIGN.md 不存在：" + designPath);
  const current = readFileSync(designPath, "utf8");
  const expected = applyToDocument(current, buildFrontmatter(defaultTheme), buildBlocks());
  if (check) {
    if (current !== expected) throw new Error("DESIGN.md 的 frontmatter 或生成区块已过期；运行 node scripts/build-design-md.mjs");
    return { changed: false };
  }
  if (current !== expected) writeFileSync(designPath, expected, "utf8");
  return { changed: current !== expected };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const result = buildDesignMd({ check });
  console.log(check ? "DESIGN.md 已是最新" : result.changed ? "DESIGN.md 已更新" : "DESIGN.md 无变化");
}
