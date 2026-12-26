// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

// 同步子进程会阻塞 worker 事件循环，饿掉 vitest 的 RPC 心跳（实测触发 onTaskUpdate 超时），所以用异步调用。
const runCli = promisify(execFile);
import {
  analyze,
  compareWithAllowlist,
  groupFindings,
  lengthRule,
  loadAllowlist,
  RULES,
} from "../scripts/validate-tokens.js";

// 组件令牌门禁的行为测试。
// 真实仓库部分只断言「没有未登记的违规、登记与实际一致、未知令牌为 0」；
// 拦截能力用临时 fixture 证明，不依赖仓库当前是否干净。
const root = process.cwd();
const fixtures = [];

const makeRepo = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "wineryui-tokens-"));
  fixtures.push(dir);
  mkdirSync(join(dir, "tokens", "dist"), { recursive: true });
  mkdirSync(join(dir, "components", "css"), { recursive: true });
  writeFileSync(
    join(dir, "tokens", "dist", "wineryui.css"),
    ":root {\n  --winery-accent: #2c5f8a;\n  --winery-border: rgba(40,80,140,0.15);\n  --winery-layout-base-unit: 8px;\n}\n",
  );
  for (const [name, text] of Object.entries(files)) {
    writeFileSync(join(dir, "components", "css", name), text);
  }
  return dir;
};

const rulesOf = (result) => result.findings.map((finding) => finding.rule);
const valuesOf = (result, rule) => result.findings.filter((f) => f.rule === rule).map((f) => f.value);

afterAll(() => {
  for (const dir of fixtures) rmSync(dir, { recursive: true, force: true });
});

describe("真实仓库门禁状态", () => {
  const result = analyze(root);
  const comparison = compareWithAllowlist(groupFindings(result.findings), loadAllowlist(root));

  it("没有未登记、超出登记或失效的条目", () => {
    expect(comparison.added).toEqual([]);
    expect(comparison.exceeded).toEqual([]);
    expect(comparison.stale).toEqual([]);
    expect(comparison.todoReasons).toEqual([]);
  });

  it("每条登记都写了非 TODO 的保留理由", () => {
    for (const entry of loadAllowlist(root).entries) {
      expect(entry.reason, entry.file + "|" + entry.rule).toBeTruthy();
      expect(entry.reason).not.toContain("TODO");
    }
  });

  it("组件引用的 --winery-* 全部存在于 tokens/dist", () => {
    expect(result.findings.filter((finding) => finding.rule === "unknown-token")).toEqual([]);
  });

  it("命中只落在已定义的规则上", () => {
    for (const finding of result.findings) expect(Object.keys(RULES)).toContain(finding.rule);
  });

  it("命令行入口以退出码 0 结束", async () => {
    const { stdout } = await runCli(process.execPath, ["scripts/validate-tokens.js", "--json"], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
    });
    const parsed = JSON.parse(stdout);
    expect(parsed.ok).toBe(true);
    expect(parsed.files).toBeGreaterThan(0);
  });
});

describe("规则分类", () => {
  it("结构常量豁免，其余长度按属性归类", () => {
    expect(lengthRule("border")).toBeNull();
    expect(lengthRule("border-left-width")).toBeNull();
    expect(lengthRule("outline")).toBeNull();
    expect(lengthRule("outline-offset")).toBeNull();
    expect(lengthRule("stroke-width")).toBeNull();
    expect(lengthRule("border-radius")).toBe("radius");
    expect(lengthRule("border-top-left-radius")).toBe("radius");
    expect(lengthRule("box-shadow")).toBe("shadow");
    expect(lengthRule("font-size")).toBe("font-size");
    expect(lengthRule("letter-spacing")).toBe("letter-spacing");
    expect(lengthRule("padding-inline")).toBe("spacing");
    expect(lengthRule("row-gap")).toBe("spacing");
    expect(lengthRule("width")).toBe("geometry");
  });

  it("结构常量与注释、选择器伪类不产生误报", () => {
    const dir = makeRepo({
      "clean.css": [
        "/* 注释里的 #ff0000 与 12px 不算 */",
        ".wui-clean {",
        "  border: 1px solid var(--winery-border);",
        "  outline: 2px solid var(--winery-accent);",
        "  outline-offset: 2px;",
        "  color: var(--winery-accent);",
        "  padding: calc(var(--winery-layout-base-unit) * 2);",
        "}",
        ".wui-clean:hover{color:var(--winery-accent)}",
        ".wui-clean::after { content: \"\"; }",
      ].join("\n"),
    });
    expect(analyze(dir).findings).toEqual([]);
  });

  it("颜色按完整字面量区分，rgba 透明度不同算不同值", () => {
    const dir = makeRepo({
      "scrim.css": ".a { background: rgba(0, 0, 0, 0.5); }\n.b { background: rgba(0, 0, 0, 0.15); }\n",
    });
    expect(valuesOf(analyze(dir), "color").sort()).toEqual(["rgba(0, 0, 0, 0.15)", "rgba(0, 0, 0, 0.5)"]);
  });

  it("未知令牌与未定义局部变量都会被报出", () => {
    const dir = makeRepo({
      "token.css": ".a { color: var(--winery-not-real); }\n.b { color: var(--wui-missing-local); }\n",
    });
    const rules = rulesOf(analyze(dir));
    expect(rules).toContain("unknown-token");
    expect(rules).toContain("undefined-local");
  });

  it("同一文件内定义的局部变量不算违规", () => {
    const dir = makeRepo({
      "local.css": ".a { --wui-local-gap: 2px; gap: var(--wui-local-gap); }\n",
    });
    const result = analyze(dir);
    expect(result.findings.filter((f) => f.rule === "undefined-local")).toEqual([]);
    // 局部变量定义里的字面量仍然按 geometry 报出，不会被漏掉。
    expect(rulesOf(result)).toContain("geometry");
  });
});

describe("登记机制真的会拦", () => {
  const css = ".a { background: #ff0000; }\n";

  it("未登记的新违规会失败", () => {
    const dir = makeRepo({ "new.css": css });
    const comparison = compareWithAllowlist(groupFindings(analyze(dir).findings), { entries: [] });
    expect(comparison.added).toHaveLength(1);
    expect(comparison.added[0]).toMatchObject({ file: "components/css/new.css", rule: "color", value: "#ff0000" });
  });

  it("登记后通过，计数超出则失败", () => {
    const dir = makeRepo({ "new.css": css + ".b { background: #ff0000; }\n" });
    const allowlist = {
      entries: [
        { file: "components/css/new.css", rule: "color", reason: "测试登记", values: { "#ff0000": 1 } },
      ],
    };
    const comparison = compareWithAllowlist(groupFindings(analyze(dir).findings), allowlist);
    expect(comparison.added).toEqual([]);
    expect(comparison.exceeded).toHaveLength(1);
    expect(comparison.exceeded[0]).toMatchObject({ value: "#ff0000", count: 2, limit: 1 });
  });

  it("违规修掉但登记没同步会失败（防止条目被悄悄复用）", () => {
    const dir = makeRepo({ "new.css": ".a { color: var(--winery-accent); }\n" });
    const allowlist = {
      entries: [
        { file: "components/css/new.css", rule: "color", reason: "测试登记", values: { "#ff0000": 1 } },
      ],
    };
    const comparison = compareWithAllowlist(groupFindings(analyze(dir).findings), allowlist);
    expect(comparison.stale).toHaveLength(1);
    expect(comparison.stale[0]).toMatchObject({ value: "#ff0000", limit: 1, now: 0 });
  });

  it("理由仍是 TODO 时失败", () => {
    const dir = makeRepo({ "new.css": css });
    const allowlist = {
      entries: [
        { file: "components/css/new.css", rule: "color", reason: "TODO：填写保留理由", values: { "#ff0000": 1 } },
      ],
    };
    const comparison = compareWithAllowlist(groupFindings(analyze(dir).findings), allowlist);
    expect(comparison.todoReasons).toHaveLength(1);
  });

  it("换一个不同的颜色不会被已有登记掩盖", () => {
    const dir = makeRepo({ "new.css": ".a { background: #00ff00; }\n" });
    const allowlist = {
      entries: [
        { file: "components/css/new.css", rule: "color", reason: "测试登记", values: { "#ff0000": 1 } },
      ],
    };
    const comparison = compareWithAllowlist(groupFindings(analyze(dir).findings), allowlist);
    expect(comparison.added.map((item) => item.value)).toEqual(["#00ff00"]);
    expect(comparison.stale.map((item) => item.value)).toEqual(["#ff0000"]);
  });
});
