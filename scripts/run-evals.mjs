#!/usr/bin/env node
// Kami 式评分器：把契约里的禁止项与同源示例变成可执行的检查。
// 五个 grader：contract-fidelity / no-placeholders / no-prohibited-usage / no-slop-copy / skill-fired
// 用法：node scripts/run-evals.mjs [--json]
// 结论只说明「公开资料与示例是否自洽」，不等于 AI 复现或视觉验收通过。
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const PLACEHOLDER_PATTERNS = [
  { name: "lorem", pattern: /lorem/i },
  { name: "jane-doe", pattern: /jane doe/i },
  { name: "acme", pattern: /acme/i },
  { name: "todo", pattern: /\bTODO\b/ },
  { name: "fixme", pattern: /\bFIXME\b/ },
  { name: "xxx", pattern: /\bxxx\b/i },
  { name: "占位", pattern: /占位/ },
  { name: "placeholder", pattern: /placeholder/i },
];

const SLOP_COPY_PATTERNS = [
  { name: "elevate-your", pattern: /\bElevate your\b/i },
  { name: "unleash", pattern: /\bUnleash (the|your)\b/i },
  { name: "seamless-experience", pattern: /\bSeamless (experience|integration|workflow)\b/i },
  { name: "placeholder-person", pattern: /\b(John|Jane) Doe\b/ },
  { name: "placeholder-company", pattern: /\bAcme (Corp|Inc|Company)\b/ },
  { name: "vague-button-copy", pattern: />\s*(确定|提交|点击这里|了解更多|Click here|Learn more)\s*</ },
];

const PROHIBITED_PATTERNS = [
  { name: "dangerously-set-inner-html", pattern: /dangerouslySetInnerHTML/ },
  { name: "hardcoded-hex-color", pattern: /#[0-9a-fA-F]{6}\b/ },
  { name: "inline-style-object", pattern: /style=\{\{/ },
];

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(jsx|vue|js)$/.test(name)) out.push(path);
  }
  return out;
}

function packageName(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

export function runEvals(repoRoot = root) {
  const findings = [];
  const add = (grader, severity, message, file) => findings.push({ grader, severity, message, ...(file ? { file } : {}) });
  const read = (path) => readFileSync(join(repoRoot, path), "utf8");
  const json = (path) => JSON.parse(read(path));

  const tokenCss = read("tokens/dist/wineryui.css");
  const definedTokens = new Set([...tokenCss.matchAll(/^\s*(--winery-[a-z0-9-]+)\s*:/gm)].map((match) => match[1]));
  const pkg = json("package.json");
  const declaredPackages = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);

  const contractDir = join(repoRoot, "docs", "ai", "contracts");
  const bundles = existsSync(contractDir)
    ? readdirSync(contractDir).filter((file) => file.endsWith(".json")).map((file) => ({
        path: `docs/ai/contracts/${file}`,
        bundle: json(`docs/ai/contracts/${file}`),
      }))
    : [];

  // 1. contract-fidelity：契约说的文件、导入、示例、令牌必须真实存在
  for (const { path: bundlePath, bundle } of bundles) {
    for (const entry of bundle.entries ?? []) {
      const label = `${bundlePath}#${entry.id}`;
      for (const source of entry.sourceFiles ?? []) {
        if (!existsSync(join(repoRoot, source))) add("contract-fidelity", "error", `sourceFiles 不存在：${source}`, label);
      }
      for (const item of entry.imports ?? []) {
        if (item.path && !existsSync(join(repoRoot, item.path))) add("contract-fidelity", "error", `imports.path 不存在：${item.path}`, label);
      }
      for (const example of entry.examples ?? []) {
        if (example.sourcePath && !existsSync(join(repoRoot, example.sourcePath))) {
          add("contract-fidelity", "error", `examples.sourcePath 不存在：${example.sourcePath}`, label);
        }
      }
      for (const token of entry.tokens ?? []) {
        const name = typeof token === "string" ? token : token?.name;
        // 只校验纯令牌名；契约里允许用散文描述一组令牌（含中文、顿号、* 通配）。
        if (typeof name === "string" && /^--winery-[a-z0-9-]+$/.test(name) && !definedTokens.has(name)) {
          add("contract-fidelity", "error", `tokens 引用了未定义的 ${name}`, label);
        }
      }
      const sourceText = (entry.sourceFiles ?? []).filter((file) => existsSync(join(repoRoot, file))).map(read).join("\n");
      for (const prop of entry.props ?? []) {
        const name = prop?.name;
        if (typeof name !== "string" || !/^[A-Za-z][\w-]*$/.test(name)) continue;
        if (!new RegExp(`\\b${name.replace(/[-]/g, "\\-")}\\b`).test(sourceText)) {
          add("contract-fidelity", "warning", `props.${name} 在 sourceFiles 里找不到对应实现`, label);
        }
      }
    }
  }

  // 2/3. 示例语料：占位文本与禁止用法
  const exampleFiles = [
    ...walk(join(repoRoot, "docs", "ai", "examples")),
    ...walk(join(repoRoot, "showcase", "src", "vue", "examples")),
    join(repoRoot, "showcase", "src", "core-examples.jsx"),
  ].filter((path) => existsSync(path));

  for (const file of exampleFiles) {
    const relative = file.replace(repoRoot + "/", "");
    const text = readFileSync(file, "utf8");
    for (const { name, pattern } of PLACEHOLDER_PATTERNS) {
      if (pattern.test(text)) add("no-placeholders", "error", `示例含占位文本（${name}）`, relative);
    }
    for (const { name, pattern } of PROHIBITED_PATTERNS) {
      if (pattern.test(text)) add("no-prohibited-usage", "error", `示例含禁止用法（${name}）`, relative);
    }
    for (const { name, pattern } of SLOP_COPY_PATTERNS) {
      if (pattern.test(text)) add("no-slop-copy", "error", `示例含营销套话或无信息文案（${name}）`, relative);
    }
    for (const match of text.matchAll(/from\s+["']([^"'.][^"']*)["']/g)) {
      const name = packageName(match[1]);
      if (!declaredPackages.has(name)) add("no-prohibited-usage", "error", `示例引入了未声明的包：${name}`, relative);
    }
  }

  for (const { path: bundlePath, bundle } of bundles) {
    for (const entry of bundle.entries ?? []) {
      if (!Array.isArray(entry.prohibited) || entry.prohibited.length === 0) {
        add("no-prohibited-usage", "error", "契约的 prohibited 为空，禁止项形同虚设", `${bundlePath}#${entry.id}`);
      }
    }
  }

  // 4. skill-fired：示例必须绑定契约或显式声明不是 AI 生成复现
  if (existsSync(join(repoRoot, "docs", "ai", "index.json"))) {
    const index = json("docs/ai/index.json");
    for (const entry of index.entries ?? []) {
      if (!entry.id?.startsWith("recipe.example.")) continue;
      const bound = (entry.contracts ?? []).length > 0 || Boolean(entry.aiGenerated);
      if (!bound) add("skill-fired", "error", "示例既没有绑定契约也没有声明 aiGenerated 状态", entry.id);
    }
    for (const entry of index.entries ?? []) {
      if (entry.kind !== "component" || entry.status !== "contract-reviewed") continue;
      const platforms = new Set((entry.contracts ?? []).map((contract) => contract.platform));
      if (!platforms.has("react") || !platforms.has("vue")) {
        add("skill-fired", "error", "标记为 contract-reviewed 但缺少 react 或 vue 契约", entry.id);
      }
    }
  }

  const summary = {
    errors: findings.filter((finding) => finding.severity === "error").length,
    warnings: findings.filter((finding) => finding.severity === "warning").length,
    contracts: bundles.reduce((total, { bundle }) => total + (bundle.entries?.length ?? 0), 0),
    examples: exampleFiles.length,
  };
  return { schemaVersion: 1, scope: "公开资料与示例自洽性；不等于 AI 复现、视觉或设备验收通过。", summary, findings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = runEvals();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const finding of report.findings) {
      console.log(`${finding.severity === "error" ? "✗" : "!"} [${finding.grader}] ${finding.message}${finding.file ? " — " + finding.file : ""}`);
    }
    console.log(`评分器：${report.summary.contracts} 条契约、${report.summary.examples} 个示例文件；error ${report.summary.errors}、warning ${report.summary.warnings}`);
  }
  if (report.summary.errors > 0) process.exit(1);
}
