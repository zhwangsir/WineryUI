import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { checkDesignMd } from "../scripts/check-design-md.mjs";
import { buildSelectionIndex } from "../scripts/build-selection-index.mjs";

const root = process.cwd();
const design = readFileSync(resolve(root, "DESIGN.md"), "utf8");
const registry = JSON.parse(readFileSync(resolve(root, "components/registry.json"), "utf8"));
const selection = JSON.parse(readFileSync(resolve(root, "docs/ai/selection-index.json"), "utf8"));

describe("DESIGN.md 规范层", () => {
  it("离线结构校验没有 findings", () => {
    expect(checkDesignMd()).toEqual([]);
  });

  it("frontmatter 覆盖 5 套主题的语义色名", () => {
    const frontmatter = JSON.parse(design.slice(4, design.indexOf("\n---\n", 4) + 1));
    const themes = ["cool-blue", "dark-console", "editorial", "minimal-mono", "warm-amber"];
    for (const slug of themes) {
      const theme = JSON.parse(readFileSync(resolve(root, `tokens/themes/${slug}.json`), "utf8"));
      for (const name of Object.keys(theme.semantic.color)) {
        expect(Object.keys(frontmatter.colors)).toContain(name);
      }
    }
  });

  it("不再引用已废弃的裸令牌名", () => {
    expect(design).not.toMatch(/`--(bg|surface|fg|muted|border|accent)`/);
  });

  it("生成区块标记齐全", () => {
    for (const name of ["themes", "colors", "typography", "spacing", "spacingScale", "rounded", "shadow", "motion", "tokenCount", "tokenNames"]) {
      expect(design).toContain(`<!-- winery:generated:${name}:start -->`);
      expect(design).toContain(`<!-- winery:generated:${name}:end -->`);
    }
  });
});

describe("选型索引", () => {
  it("与生成器输出一致", () => {
    expect(() => buildSelectionIndex({ check: true })).not.toThrow();
  });

  it("覆盖 registry 全部组件且语义字段齐全", () => {
    expect(selection.count).toBe(registry.items.length);
    expect(selection.entries).toHaveLength(registry.items.length);
    for (const entry of selection.entries) {
      expect(entry.occasion.length).toBeGreaterThan(0);
      expect(entry.tone.length).toBeGreaterThan(0);
      expect(entry.notFor.length).toBeGreaterThan(0);
      expect(["low", "medium", "high"]).toContain(entry.visualWeight);
    }
  });

  it("契约状态与契约包一致", () => {
    // 期望值从契约包独立推导：React 与 Vue 契约都齐才算 contract-reviewed。
    const platformsById = new Map();
    for (const file of readdirSync(resolve(root, "docs/ai/contracts")).filter((name) => name.endsWith(".json"))) {
      const bundle = JSON.parse(readFileSync(resolve(root, `docs/ai/contracts/${file}`), "utf8"));
      for (const entry of bundle.entries ?? []) {
        const platform = entry.framework || entry.platform || bundle.platform;
        if (platform !== "react" && platform !== "vue") continue;
        if (!platformsById.has(entry.id)) platformsById.set(entry.id, new Set());
        platformsById.get(entry.id).add(platform);
      }
    }
    const expected = [...platformsById.entries()]
      .filter(([, platforms]) => platforms.has("react") && platforms.has("vue"))
      .map(([id]) => id)
      .sort();
    const reviewed = selection.entries
      .filter((entry) => entry.contractStatus === "contract-reviewed")
      .map((entry) => entry.id)
      .sort();
    expect(reviewed).toEqual(expected);
    // 五个核心组件必须始终在列，契约回退时不能静默丢失。
    for (const name of ["button", "modal", "switch", "tabs", "text-field"]) {
      expect(reviewed).toContain(`component.${name}`);
    }
  });
});
