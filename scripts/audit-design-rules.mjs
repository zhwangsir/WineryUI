#!/usr/bin/env node
// WineryUI 设计规则离线合规审计（RFC 2119 分级）。
// 与 scripts/validate-tokens.js 互补：那边管「令牌引用与字面量」，这边管「几何、玻璃、密度、微文案与资料自洽」。
//
// 用法：
//   node scripts/audit-design-rules.mjs                    门禁，退出码 0 / 1
//   node scripts/audit-design-rules.mjs --json             机器可读输出
//   node scripts/audit-design-rules.mjs --update-allowlist 按当前实际重建豁免计数（保留已有 reason）
//
// 豁免纪律：每个 rule + file 必须写非空且不含 TODO 的理由；计数只允许减少。
// 新增违规、计数超出、条目失效（已修掉却没收缩）都会让门禁失败。
// 本脚本只做静态源码与产物一致性检查，不替代真实浏览器与设备验收。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDesignMd } from "./build-design-md.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ALLOWLIST_FILE = "scripts/audit-design-rules.allowlist.json";
const START_CARD_FILE = "docs/ai/start.md";
const START_CARD_MAX_BYTES = 2560;
const TODO_MARK = "TODO";

export const RULES = {
  "WUI-001": "组件 CSS 禁止 !important（reduced-motion 全局兜底除外）",
  "WUI-002": "backdrop-filter 只允许用于浮层与登记的玻璃选择器，普通布局面板禁用",
  "WUI-003": "核心交互控件禁止 text-transform: uppercase",
  "WUI-004": "含 @keyframes 或 animation 的组件 CSS 必须提供 prefers-reduced-motion 降级",
  "WUI-005": "docs/ai/start.md 必须存在、不超过 2560 字节且包含红线与工具索引",
  "WUI-006": "DESIGN.md 的 frontmatter 与生成区块必须与 tokens 同步",
  "WUI-007": "展示页与示例禁止新增 01 · 式装饰编号眉题",
  "WUI-008": "展示页与示例禁止 AI slop 营销套话与占位人名/公司",
  "WUI-009": "组件源码禁止把无信息文案（确定 / 提交 / OK / Submit 等）写死为按钮文本",
  "WUI-010": "五个主题定义的 --winery-* 变量集合必须与产物一致",
  "WUI-011": "data-winery-density 覆盖块只允许修改 --winery-layout-density-* 变量",
  "WUI-012": "同心圆角令牌必须存在且满足 nested < control、nested-card < card",
};

const OVERLAY_SELECTOR = /(glass|modal|popover|dropdown|drawer|tooltip|message|notification|toast|floating|nav|menu|dialog)/i;
const CORE_CONTROL_SELECTOR = /\.wui-(btn|input|textarea|select|checkbox|radio|switch|tabs)(?![\w-])/;
const SLOP_PATTERNS = [
  { name: "elevate-your", pattern: /\bElevate your\b/i },
  { name: "unleash", pattern: /\bUnleash (the|your)\b/i },
  { name: "seamless-experience", pattern: /\bSeamless (experience|integration|workflow)\b/i },
  { name: "lorem-ipsum", pattern: /lorem ipsum/i },
  { name: "placeholder-person", pattern: /\b(John|Jane) Doe\b/ },
  { name: "placeholder-company", pattern: /\bAcme (Corp|Inc|Company)\b/ },
];
const VAGUE_BUTTON_TEXT = />\s*(确定|提交|点击这里|了解更多|OK|Submit|Click here|Learn more)\s*</;
const NUMBERED_EYEBROW = /(?:>\s*|["'`])0[1-9]\s*·/;

function listFiles(dir, exts) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => exts.some((ext) => name.endsWith(ext)))
    .filter((name) => statSync(join(dir, name)).isFile())
    .map((name) => join(dir, name))
    .sort();
}

function maskCssComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}

function selectorForDeclaration(css, index) {
  const before = css.slice(0, index);
  const open = before.lastIndexOf("{");
  if (open === -1) return "";
  const closeBefore = before.lastIndexOf("}");
  if (closeBefore > open) return "";
  const headerStart = Math.max(before.lastIndexOf("}", open - 1), before.lastIndexOf("{", open - 1)) + 1;
  return before.slice(headerStart, open).trim();
}

function extractThemeBlocks(css) {
  const blocks = new Map();
  const re = /\[data-winery-theme="([^"]+)"\]\s*\{([\s\S]*?)\n\}/g;
  let m;
  while ((m = re.exec(css)) !== null) {
    const decls = new Map();
    const declRe = /(--winery-[a-z0-9-]+)\s*:\s*([^;]+);/g;
    let d;
    while ((d = declRe.exec(m[2])) !== null) decls.set(d[1], d[2].trim());
    blocks.set(m[1], decls);
  }
  return blocks;
}

export function collectViolations(repoRoot = ROOT) {
  const violations = [];
  const read = (rel) => readFileSync(join(repoRoot, rel), "utf8");
  const rel = (abs) => abs.slice(repoRoot.length + 1).split("\\").join("/");
  const add = (rule, file, message) => violations.push({ rule, file, message });

  const componentCss = listFiles(join(repoRoot, "components/css"), [".css"]);
  const showcaseCss = listFiles(join(repoRoot, "showcase/src"), [".css"]);

  for (const abs of componentCss) {
    const file = rel(abs);
    const raw = readFileSync(abs, "utf8");
    const css = maskCssComments(raw);
    for (const m of css.matchAll(/!important/g)) {
      add("WUI-001", file, "组件 CSS 含 !important");
    }
    for (const m of css.matchAll(/text-transform\s*:\s*uppercase/g)) {
      const selector = selectorForDeclaration(css, m.index);
      if (CORE_CONTROL_SELECTOR.test(selector)) {
        add("WUI-003", file, "核心交互控件选择器 " + (selector || "(未知)") + " 使用了 text-transform: uppercase");
      }
    }
    if ((/@keyframes|\banimation\s*:/.test(css)) && !/prefers-reduced-motion/.test(css)) {
      add("WUI-004", file, "含 @keyframes 或 animation，但文件内缺少 prefers-reduced-motion 降级");
    }
  }

  for (const abs of [...componentCss, ...showcaseCss]) {
    const file = rel(abs);
    const css = maskCssComments(readFileSync(abs, "utf8"));
    for (const m of css.matchAll(/(?:-webkit-)?backdrop-filter\s*:/g)) {
      const selector = selectorForDeclaration(css, m.index);
      if (!OVERLAY_SELECTOR.test(selector)) {
        add("WUI-002", file, "非浮层/玻璃选择器 " + (selector || "(未知)") + " 使用了 backdrop-filter");
      }
    }
  }

  const startPath = join(repoRoot, START_CARD_FILE);
  if (!existsSync(startPath)) {
    add("WUI-005", START_CARD_FILE, "L0 速查卡不存在");
  } else {
    const text = readFileSync(startPath, "utf8");
    const bytes = Buffer.byteLength(text, "utf8");
    if (bytes > START_CARD_MAX_BYTES) {
      add("WUI-005", START_CARD_FILE, "L0 速查卡 " + bytes + " 字节，超过 " + START_CARD_MAX_BYTES + " 字节上限");
    }
    if (!text.includes("五条红线") || !text.includes("MCP 工具")) {
      add("WUI-005", START_CARD_FILE, "L0 速查卡缺少「五条红线」或「MCP 工具」索引");
    }
  }

  try {
    buildDesignMd({ check: true, root: repoRoot });
  } catch (e) {
    add("WUI-006", "DESIGN.md", e.message);
  }

  const showcaseCode = listFiles(join(repoRoot, "showcase/src"), [".jsx", ".vue", ".js"]);
  const aiExamples = existsSync(join(repoRoot, "docs/ai/examples"))
    ? listFiles(join(repoRoot, "docs/ai/examples"), [".jsx", ".vue", ".js"])
    : [];
  for (const abs of [...showcaseCode, ...aiExamples]) {
    const file = rel(abs);
    const text = readFileSync(abs, "utf8");
    if (NUMBERED_EYEBROW.test(text)) {
      add("WUI-007", file, "含 01 · 式装饰编号眉题");
    }
    for (const { name, pattern } of SLOP_PATTERNS) {
      if (pattern.test(text)) add("WUI-008", file, "含 AI slop 或占位文本（" + name + "）");
    }
  }

  const componentCode = [
    ...listFiles(join(repoRoot, "components/react"), [".jsx", ".js"]),
    ...listFiles(join(repoRoot, "components/vue"), [".vue"]),
  ];
  for (const abs of componentCode) {
    const text = readFileSync(abs, "utf8");
    if (VAGUE_BUTTON_TEXT.test(text)) {
      add("WUI-009", rel(abs), "把无信息文案写死为按钮文本");
    }
  }

  const tokenCss = read("tokens/dist/wineryui.css");
  const themeBlocks = extractThemeBlocks(tokenCss);
  const defaultDecls = themeBlocks.get("editorial") || themeBlocks.values().next().value;
  const expectedNames = defaultDecls ? [...defaultDecls.keys()].sort() : [];
  for (const [slug, decls] of themeBlocks) {
    const names = [...decls.keys()].sort();
    if (JSON.stringify(names) !== JSON.stringify(expectedNames)) {
      const missing = expectedNames.filter((n) => !decls.has(n));
      const extra = names.filter((n) => !expectedNames.includes(n));
      add("WUI-010", "tokens/themes/" + slug + ".json", "主题变量集合不一致；缺失 " + (missing.join(",") || "无") + "，多出 " + (extra.join(",") || "无"));
    }
    const px = (v) => {
      const m = String(v || "").match(/^(-?\d+(?:\.\d+)?)px$/);
      return m ? Number(m[1]) : NaN;
    };
    const nested = px(decls.get("--winery-radius-nested"));
    const nestedCard = px(decls.get("--winery-radius-nested-card"));
    const control = px(decls.get("--winery-radius-control"));
    const card = px(decls.get("--winery-radius-card"));
    if (!(nested < control) || !(nestedCard < card)) {
      add("WUI-012", "tokens/themes/" + slug + ".json", "圆角不满足 nested < control 或 nested-card < card 的同心收缩关系");
    }
  }

  const compat = maskCssComments(read("tokens/compatibility.css"));
  for (const m of compat.matchAll(/\[data-winery-density="(compact|spacious)"\]\s*\{([\s\S]*?)\}/g)) {
    const declRe = /(--[a-z0-9-]+)\s*:/g;
    let d;
    while ((d = declRe.exec(m[2])) !== null) {
      if (!d[1].startsWith("--winery-layout-density-")) {
        add("WUI-011", "tokens/compatibility.css", "密度档位 " + m[1] + " 越权修改了 " + d[1]);
      }
    }
  }

  return violations;
}

function keyOf(v) {
  return v.rule + "::" + v.file;
}

export function auditDesignRules(repoRoot = ROOT) {
  const violations = collectViolations(repoRoot);
  const allowlistPath = join(repoRoot, ALLOWLIST_FILE);
  const allowlist = existsSync(allowlistPath) ? JSON.parse(readFileSync(allowlistPath, "utf8")) : {};
  const counts = new Map();
  for (const v of violations) {
    const key = keyOf(v);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const findings = [];
  for (const v of violations) {
    const entry = allowlist[v.rule]?.[v.file];
    if (!entry || typeof entry.reason !== "string" || entry.reason.trim() === "" || entry.reason.includes(TODO_MARK)) {
      findings.push({ severity: "error", rule: v.rule, file: v.file, message: v.message + "（未登记或理由无效）" });
    } else if (counts.get(keyOf(v)) > entry.count) {
      findings.push({
        severity: "error",
        rule: v.rule,
        file: v.file,
        message: v.message + "（实际 " + counts.get(keyOf(v)) + " 处，超出登记上限 " + entry.count + " 处）",
      });
    }
  }

  for (const [rule, files] of Object.entries(allowlist)) {
    for (const [file, entry] of Object.entries(files)) {
      const key = rule + "::" + file;
      const actual = counts.get(key) || 0;
      if (actual === 0) {
        findings.push({ severity: "error", rule, file, message: "豁免条目已失效：实际违规为 0，请删除该条目" });
      } else if (actual < entry.count) {
        findings.push({
          severity: "error",
          rule,
          file,
          message: "豁免计数已过期：实际 " + actual + " 处 < 登记 " + entry.count + " 处，请收缩豁免",
        });
      }
      if (typeof entry.reason !== "string" || entry.reason.trim() === "" || entry.reason.includes(TODO_MARK)) {
        findings.push({ severity: "error", rule, file, message: "豁免理由为空或含 TODO" });
      }
    }
  }

  return {
    schemaVersion: 1,
    scope: "静态源码与产物一致性；不等于视觉、浏览器或设备验收通过。",
    rules: RULES,
    summary: {
      violations: violations.length,
      allowlisted: violations.length,
      errors: findings.length,
    },
    violations,
    findings,
  };
}

function updateAllowlist(repoRoot = ROOT) {
  const violations = collectViolations(repoRoot);
  const allowlistPath = join(repoRoot, ALLOWLIST_FILE);
  const existing = existsSync(allowlistPath) ? JSON.parse(readFileSync(allowlistPath, "utf8")) : {};
  const counts = new Map();
  for (const v of violations) {
    const key = keyOf(v);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const next = {};
  for (const v of violations) {
    if (!next[v.rule]) next[v.rule] = {};
    if (!next[v.rule][v.file]) {
      const prevReason = existing[v.rule]?.[v.file]?.reason;
      next[v.rule][v.file] = {
        count: counts.get(keyOf(v)),
        reason: typeof prevReason === "string" && prevReason.trim() !== "" ? prevReason : TODO_MARK,
      };
    }
  }
  const sorted = {};
  for (const rule of Object.keys(next).sort()) {
    sorted[rule] = {};
    for (const file of Object.keys(next[rule]).sort()) sorted[rule][file] = next[rule][file];
  }
  writeFileSync(allowlistPath, JSON.stringify(sorted, null, 2) + "\n", "utf8");
  return sorted;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--update-allowlist")) {
    const next = updateAllowlist();
    const todoCount = Object.values(next).reduce(
      (n, files) => n + Object.values(files).filter((e) => e.reason === TODO_MARK).length,
      0,
    );
    console.log("已更新 " + ALLOWLIST_FILE + "（" + Object.keys(next).length + " 条规则，" + todoCount + " 条待填理由）");
    process.exit(todoCount > 0 ? 1 : 0);
  }
  const report = auditDesignRules();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const f of report.findings) {
      console.log("✗ [" + f.rule + "] " + f.message + " — " + f.file);
    }
    console.log("离线审计：" + Object.keys(RULES).length + " 条规则，当前命中 " + report.summary.violations + " 处，未通过 " + report.summary.errors + " 项");
  }
  if (report.summary.errors > 0) process.exit(1);
}
