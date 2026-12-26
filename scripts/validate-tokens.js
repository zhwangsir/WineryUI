#!/usr/bin/env node
// WineryUI 组件令牌门禁。
//
// 扫描 components/ 下的 css / jsx / vue：
//   - var(--winery-*) 必须已在 tokens/dist/wineryui.css 中定义
//   - var(--wui-*) 必须在同一文件内定义
//   - 颜色、圆角、阴影、字体族、字号、字距、间距与其余长度不得写死字面量
//   - border / outline / stroke 宽度属于结构常量（AGENTS.md §3），本门禁豁免
//
// 存量违规通过 scripts/validate-tokens.allowlist.json 显式登记：每个 file+rule 组合必须写理由，
// 计数只允许减少。出现新违规、计数超出、条目失效（已修掉却没更新）或理由仍是 TODO 时门禁失败。
//
// 用法：
//   node scripts/validate-tokens.js                    门禁，退出码 0 / 1
//   node scripts/validate-tokens.js --json             机器可读输出
//   node scripts/validate-tokens.js --update-allowlist 按当前实际重建 values（保留已有 reason）
//
// 本脚本只做静态源码检查：不渲染页面，不验证视觉结果。

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TARGET_DIR = "components";
const TOKENS_FILE = "tokens/dist/wineryui.css";
const ALLOWLIST_FILE = "scripts/validate-tokens.allowlist.json";
const TODO_MARK = "TODO";

export const RULES = {
  "unknown-token": "var(--winery-*) 未在 tokens/dist/wineryui.css 中定义",
  "undefined-local": "var(--wui-*) 未在同一文件内定义",
  "color": "硬编码颜色字面量（hex / rgb / rgba / hsl / hsla）",
  "radius": "border-radius 使用字面长度",
  "shadow": "box-shadow / text-shadow 使用字面长度",
  "font-family": "font-family 未使用 var()",
  "font-size": "font-size 使用字面长度",
  "letter-spacing": "letter-spacing 使用字面长度",
  "spacing": "padding / margin / gap 使用字面长度",
  "geometry": "其余属性使用字面长度（width / height / top / left / transform 等）",
};

// AGENTS.md §3：1px 边界、焦点轮廓等结构/可用性常量应说明用途，不强制令牌化。
const STRUCTURAL_PROPS = /^(border(-(top|right|bottom|left|block|inline))?(-width)?|outline|outline-offset|stroke-width)$/;

const LENGTH = /(?<![\w.#-])(-?\d+(?:\.\d+)?)(px|rem|em)\b/g;
const COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)/g;
const VAR_REF = /var\(\s*(--[a-zA-Z0-9-]+)/g;
const LOCAL_DEF = /(--wui-[a-zA-Z0-9-]+)["']?\s*:/g;
const STYLE_BLOCK = /<style[^>]*>[\s\S]*?<\/style>/g;

const lineOf = (text, index) => {
  let line = 1;
  for (let i = 0; i < index; i += 1) if (text.charCodeAt(i) === 10) line += 1;
  return line;
};

const blank = (chunk) => chunk.replace(/[^\n]/g, " ");

function maskLineComments(text) {
  return text
    .split("\n")
    .map((line) => {
      const index = line.indexOf("//");
      if (index === -1) return line;
      if (index > 0 && line[index - 1] === ":") return line; // 可能是 URL 里的 //
      return line.slice(0, index) + blank(line.slice(index));
    })
    .join("\n");
}

function prepare(file, text) {
  const noBlock = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (file.endsWith(".css")) {
    return { cssParts: [{ text: noBlock, lineOffset: 1 }], jsText: "", scanText: noBlock };
  }
  if (file.endsWith(".vue")) {
    const cssParts = [];
    const ranges = [...noBlock.matchAll(STYLE_BLOCK)].map((match) => ({
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
    }));
    for (const range of ranges) {
      cssParts.push({ text: range.text, lineOffset: lineOf(noBlock, range.start) });
    }
    let jsText = maskLineComments(noBlock);
    for (const range of ranges) jsText = jsText.slice(0, range.start) + blank(range.text) + jsText.slice(range.end);
    let scanText = maskLineComments(noBlock);
    for (const range of ranges) scanText = scanText.slice(0, range.start) + range.text + scanText.slice(range.end);
    return { cssParts, jsText, scanText };
  }
  const masked = maskLineComments(noBlock);
  return { cssParts: [], jsText: masked, scanText: masked };
}

// 逐字符跟踪大括号深度：只有在规则块内部才把 buffer 当作声明解析，
// 这样 .wui-x:hover{color:red} 里的 hover 不会被误判成属性。
function scanCssDeclarations(text) {
  const declarations = [];
  let depth = 0;
  let buffer = "";
  let bufferLine = 1;
  let line = 1;
  const flush = () => {
    const trimmed = buffer.trim();
    buffer = "";
    if (!trimmed) return;
    const match = /^([a-zA-Z-]+)\s*:\s*([\s\S]*)$/.exec(trimmed);
    if (!match) return;
    declarations.push({ prop: match[1].toLowerCase(), value: match[2], line: bufferLine });
  };
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\n") line += 1;
    if (char === "{") {
      depth += 1;
      buffer = "";
      continue;
    }
    if (char === "}") {
      if (depth > 0) {
        flush();
        depth -= 1;
      }
      buffer = "";
      continue;
    }
    if (depth === 0) continue;
    if (char === ";") {
      flush();
      continue;
    }
    if (buffer === "") bufferLine = line;
    buffer += char;
  }
  return declarations;
}

export function lengthRule(prop) {
  if (!prop) return "geometry";
  if (prop === "font-size") return "font-size";
  if (prop === "letter-spacing") return "letter-spacing";
  if (prop === "box-shadow" || prop === "text-shadow") return "shadow";
  if (prop === "border-radius" || prop.endsWith("-radius")) return "radius";
  if (STRUCTURAL_PROPS.test(prop)) return null;
  if (/^(padding|margin|gap|row-gap|column-gap)(-|$)/.test(prop)) return "spacing";
  return "geometry";
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(css|jsx|vue)$/.test(name)) out.push(full);
  }
  return out;
}

function isColorContextFalsePositive(text, index) {
  const before = text.slice(Math.max(0, index - 16), index);
  return /href\s*=\s*["']?$/.test(before) || /url\(\s*["']?$/.test(before);
}

export function analyze(repoRoot = ROOT) {
  const tokensPath = join(repoRoot, TOKENS_FILE);
  const definedTokens = new Set(
    [...readFileSync(tokensPath, "utf8").matchAll(/(--winery-[a-zA-Z0-9-]+)\s*:/g)].map((match) => match[1]),
  );
  const findings = [];
  const files = walk(join(repoRoot, TARGET_DIR));

  for (const file of files) {
    const rel = relative(repoRoot, file).split("\\").join("/");
    const raw = readFileSync(file, "utf8");
    const sourceLines = raw.split("\n");
    const { cssParts, jsText, scanText } = prepare(file, raw);
    const localDefs = new Set([...scanText.matchAll(LOCAL_DEF)].map((match) => match[1]));
    const push = (rule, value, line) => {
      findings.push({
        rule,
        file: rel,
        line,
        value,
        text: (sourceLines[line - 1] ?? "").trim().slice(0, 160),
      });
    };

    for (const match of scanText.matchAll(VAR_REF)) {
      const name = match[1];
      const line = lineOf(scanText, match.index);
      if (name.startsWith("--winery-")) {
        if (!definedTokens.has(name)) push("unknown-token", name, line);
      } else if (name.startsWith("--wui-")) {
        if (!localDefs.has(name)) push("undefined-local", name, line);
      }
    }

    for (const match of scanText.matchAll(COLOR)) {
      if (isColorContextFalsePositive(scanText, match.index)) continue;
      push("color", match[0], lineOf(scanText, match.index));
    }

    for (const part of cssParts) {
      for (const declaration of scanCssDeclarations(part.text)) {
        const line = declaration.line + part.lineOffset - 1;
        if (declaration.prop === "font-family" && !/var\(/.test(declaration.value)) {
          push("font-family", declaration.value.trim().slice(0, 80), line);
        }
        const rule = lengthRule(declaration.prop);
        if (!rule) continue;
        for (const match of declaration.value.matchAll(LENGTH)) push(rule, match[0], line);
      }
    }

    if (jsText) {
      for (const match of jsText.matchAll(LENGTH)) {
        const before = jsText.slice(Math.max(0, match.index - 40), match.index);
        const propMatch = /([a-zA-Z-]+)\s*:\s*["']?\s*$/.exec(before);
        const rule = lengthRule(propMatch ? propMatch[1].toLowerCase() : "");
        if (!rule) continue;
        push(rule, match[0], lineOf(jsText, match.index));
      }
    }
  }

  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
  return { files: files.length, findings };
}

export function groupFindings(findings) {
  const grouped = new Map();
  for (const finding of findings) {
    const key = finding.file + "|" + finding.rule;
    if (!grouped.has(key)) grouped.set(key, new Map());
    const values = grouped.get(key);
    if (!values.has(finding.value)) values.set(finding.value, { count: 0, lines: [] });
    const entry = values.get(finding.value);
    entry.count += 1;
    entry.lines.push(finding.line);
  }
  return grouped;
}

export function loadAllowlist(repoRoot = ROOT) {
  const path = join(repoRoot, ALLOWLIST_FILE);
  if (!existsSync(path)) return { version: 1, entries: [] };
  return JSON.parse(readFileSync(path, "utf8"));
}

export function compareWithAllowlist(grouped, allowlist) {
  const expected = new Map();
  for (const entry of allowlist.entries ?? []) {
    expected.set(entry.file + "|" + entry.rule, {
      reason: entry.reason ?? "",
      values: new Map(Object.entries(entry.values ?? {})),
    });
  }

  const added = [];
  const exceeded = [];
  const stale = [];
  const todoReasons = [];

  for (const [key, values] of grouped) {
    const allowed = expected.get(key);
    for (const [value, info] of values) {
      const limit = allowed?.values.get(value) ?? 0;
      const [file, rule] = key.split("|");
      if (!allowed || limit === 0) added.push({ file, rule, value, count: info.count, lines: info.lines });
      else if (info.count > limit) exceeded.push({ file, rule, value, count: info.count, limit, lines: info.lines });
    }
  }

  for (const [key, entry] of expected) {
    const [file, rule] = key.split("|");
    const actual = grouped.get(key);
    for (const [value, limit] of entry.values) {
      const now = actual?.get(value)?.count ?? 0;
      if (now !== limit) stale.push({ file, rule, value, limit, now });
    }
    if (!entry.reason || entry.reason.includes(TODO_MARK)) todoReasons.push({ file, rule });
  }

  return { added, exceeded, stale, todoReasons };
}

function buildAllowlist(grouped, previous, reviewedAt) {
  const reasons = new Map();
  for (const entry of previous.entries ?? []) reasons.set(entry.file + "|" + entry.rule, entry.reason ?? "");
  const entries = [];
  for (const key of [...grouped.keys()].sort()) {
    const [file, rule] = key.split("|");
    const values = {};
    for (const [value, info] of [...grouped.get(key)].sort((a, b) => a[0].localeCompare(b[0]))) {
      values[value] = info.count;
    }
    entries.push({
      file,
      rule,
      reason: reasons.get(key) || TODO_MARK + "：填写保留理由",
      values,
    });
  }
  return {
    version: 1,
    reviewedAt,
    policy:
      "存量违规显式登记：每个 file+rule 必须写理由，计数只允许减少。新违规、计数超出、条目失效或理由仍为 TODO 时门禁失败。",
    entries,
  };
}

function formatRun(result, grouped, comparison) {
  const lines = [];
  lines.push("WineryUI 组件令牌门禁");
  lines.push("扫描目录：" + TARGET_DIR + "（" + result.files + " 个文件）");
  const byRule = {};
  for (const finding of result.findings) byRule[finding.rule] = (byRule[finding.rule] || 0) + 1;
  lines.push("命中总数：" + result.findings.length + "（已登记 " + (result.findings.length - comparison.added.reduce((sum, item) => sum + item.count, 0)) + "）");
  for (const rule of Object.keys(RULES)) {
    if (byRule[rule]) lines.push("  " + rule.padEnd(16) + byRule[rule]);
  }
  return lines;
}

function main(argv) {
  const asJson = argv.includes("--json");
  const update = argv.includes("--update-allowlist");
  const result = analyze();
  const grouped = groupFindings(result.findings);

  if (update) {
    const previous = loadAllowlist();
    const next = buildAllowlist(grouped, previous, new Date().toISOString().slice(0, 10));
    writeFileSync(join(ROOT, ALLOWLIST_FILE), JSON.stringify(next, null, 2) + "\n");
    console.log("已重建 " + ALLOWLIST_FILE + "（" + next.entries.length + " 组）；新组的 reason 为 TODO，门禁在补齐理由前会失败。");
    return 0;
  }

  const comparison = compareWithAllowlist(grouped, loadAllowlist());
  const failed =
    comparison.added.length > 0 ||
    comparison.exceeded.length > 0 ||
    comparison.stale.length > 0 ||
    comparison.todoReasons.length > 0;

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          ok: !failed,
          files: result.files,
          total: result.findings.length,
          added: comparison.added,
          exceeded: comparison.exceeded,
          stale: comparison.stale,
          todoReasons: comparison.todoReasons,
          findings: result.findings,
        },
        null,
        2,
      ),
    );
    return failed ? 1 : 0;
  }

  for (const line of formatRun(result, grouped, comparison)) console.log(line);

  const detail = new Map();
  for (const finding of result.findings) {
    const key = finding.file + "|" + finding.rule + "|" + finding.value;
    if (!detail.has(key)) detail.set(key, []);
    detail.get(key).push(finding);
  }

  if (comparison.added.length || comparison.exceeded.length) {
    console.log("\n未登记或超出登记的违规：");
    for (const item of [...comparison.added, ...comparison.exceeded]) {
      const rows = detail.get(item.file + "|" + item.rule + "|" + item.value) ?? [];
      for (const row of rows.slice(0, 4)) {
        console.log("  ✗ " + row.file + ":" + row.line + "  [" + row.rule + "] " + row.value + "  " + row.text);
      }
      if (rows.length > 4) console.log("    … 另有 " + (rows.length - 4) + " 处");
      if (item.limit !== undefined) console.log("    登记上限 " + item.limit + "，实际 " + item.count);
    }
  }

  if (comparison.stale.length) {
    console.log("\n登记已失效（实际数量与登记不一致，请复核后运行 --update-allowlist）：");
    for (const item of comparison.stale) {
      console.log("  · " + item.file + "  [" + item.rule + "] " + item.value + "：登记 " + item.limit + "，实际 " + item.now);
    }
  }

  if (comparison.todoReasons.length) {
    console.log("\n登记缺少理由（必须写明为什么保留）：");
    for (const item of comparison.todoReasons) console.log("  · " + item.file + "  [" + item.rule + "]");
  }

  if (failed) {
    console.log("\n❌ 门禁失败：存在未登记的硬编码值或登记未同步。");
    return 1;
  }
  console.log("\n✅ 门禁通过：没有新增硬编码值，登记与实际一致。");
  return 0;
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) process.exit(main(process.argv.slice(2)));

export { ROOT, TARGET_DIR, TOKENS_FILE, ALLOWLIST_FILE };
