#!/usr/bin/env node
// WineryUI Figma Variables 导出：tokens/base.json + tokens/themes/*.json -> tokens/dist/figma/
// 产物: wineryui-<slug>.figma-tokens.json（W3C DTCG：$value/$type，每主题一份 = 一个 Figma collection 组）+ index.json
// 导入路径: Tokens Studio / Figma Variables Importer 插件；语义令牌按 color/typography/spacing/radius/shadow/motion 分组。
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = JSON.parse(readFileSync(join(root, "tokens", "base.json"), "utf8"));
const themeDir = join(root, "tokens", "themes");
const outDir = join(root, "tokens", "dist", "figma");
mkdirSync(outDir, { recursive: true });

function lookup(path) {
  let cur = base;
  for (const p of path.split(".")) {
    if (cur == null || typeof cur !== "object" || !(p in cur)) return undefined;
    cur = cur[p];
  }
  return cur;
}

function resolveValue(v) {
  if (typeof v === "string") {
    const m = v.match(/^\{([^}]+)\}$/);
    if (m) {
      const r = lookup(m[1]);
      if (r === undefined) throw new Error("Unresolved token reference: " + v);
      return resolveValue(r);
    }
    return v;
  }
  if (Array.isArray(v)) return v.map(resolveValue);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) out[k] = resolveValue(val);
    return out;
  }
  return v;
}

const tok = (value, type) => ({ $value: value, $type: type });

function themeTokens(theme) {
  const s = resolveValue(theme.semantic);
  const out = { color: {}, typography: {}, spacing: {}, radius: {}, shadow: {}, motion: {} };
  for (const [k, v] of Object.entries(s.color)) out.color[k] = tok(v, "color");
  out.typography["font-display"] = tok(String(s.typography["font-display"]), "fontFamily");
  out.typography["font-body"] = tok(String(s.typography["font-body"]), "fontFamily");
  for (const [role, spec] of Object.entries(s.typography)) {
    if (role.startsWith("font-") || typeof spec !== "object") continue;
    const group = {
      size: tok(String(spec.size), "dimension"),
      weight: tok(Number(spec.weight), "fontWeight"),
      "line-height": tok(Number(spec.lineHeight), "number"),
      family: tok(String(spec.family), "fontFamily"),
    };
    if (spec.tracking !== undefined) group.tracking = tok(String(spec.tracking), "dimension");
    out.typography[role] = group;
  }
  for (const [k, v] of Object.entries(s.spacing)) out.spacing[k] = tok(String(v), "dimension");
  for (const [k, v] of Object.entries(s.radius)) out.radius[k] = tok(String(v), "dimension");
  for (const [k, v] of Object.entries(s.shadow)) out.shadow[k] = tok(String(v), "shadow");
  for (const [g, m] of Object.entries(s.motion)) {
    out.motion[g] = { duration: tok(String(m.duration), "duration"), easing: tok(String(m.easing), "cubicBezier") };
  }
  return out;
}

function countTypes(obj, acc) {
  for (const v of Object.values(obj)) {
    if (v && typeof v === "object" && "$type" in v) acc[v.$type] = (acc[v.$type] || 0) + 1;
    else if (v && typeof v === "object") countTypes(v, acc);
  }
  return acc;
}

const themeFiles = readdirSync(themeDir).filter((f) => f.endsWith(".json")).sort();
const index = [];
for (const f of themeFiles) {
  const theme = JSON.parse(readFileSync(join(themeDir, f), "utf8"));
  const slug = theme.meta.slug;
  const tokens = themeTokens(theme);
  const doc = { $extensions: { generator: "scripts/build-figma-tokens.mjs", meta: theme.meta }, ...tokens };
  const file = "wineryui-" + slug + ".figma-tokens.json";
  writeFileSync(join(outDir, file), JSON.stringify(doc, null, 2) + "\n", "utf8");
  const counts = countTypes(tokens, {});
  index.push({ file, slug, name: theme.meta.name, nameEn: theme.meta.nameEn, version: theme.meta.version, theme: theme.meta.theme, groups: Object.keys(tokens), counts });
  console.log(slug + ": " + file + " " + JSON.stringify(counts));
}
writeFileSync(join(outDir, "index.json"), JSON.stringify({ generator: "scripts/build-figma-tokens.mjs", format: "W3C DTCG ($value/$type)", collections: index }, null, 2) + "\n", "utf8");
console.log("figma index: tokens/dist/figma/index.json (" + index.length + " themes)");
