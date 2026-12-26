import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { auditDesignRules, RULES } from "../scripts/audit-design-rules.mjs";

const write = (root, rel, text) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text, "utf8");
};

const THEME_BLOCK = (slug) => `
[data-winery-theme="${slug}"] {
  --winery-surface: #ffffff;
  --winery-radius-control: 8px;
  --winery-radius-card: 12px;
  --winery-radius-nested: 6px;
  --winery-radius-nested-card: 8px;
  --winery-layout-density-scale: 1;
  --winery-layout-density-control-height: 40px;
  --winery-layout-density-row-height: 40px;
  --winery-layout-density-card-padding: 24px;
}
`;

function baseFixture() {
  const root = mkdtempSync(join(tmpdir(), "winery-rules-"));
  write(root, "docs/ai/start.md", "# 速查\n\n## 五条红线\n\n## MCP 工具\n");
  write(root, "DESIGN.md", readFileSync(join(process.cwd(), "DESIGN.md"), "utf8"));
  write(root, "tokens/dist/wineryui.css", THEME_BLOCK("editorial") + THEME_BLOCK("dark-console"));
  write(
    root,
    "tokens/compatibility.css",
    '[data-winery-density="compact"] { --winery-layout-density-scale: 0.85; }\n[data-winery-density="spacious"] { --winery-layout-density-scale: 1.15; }\n',
  );
  write(root, "components/css/button.css", ".wui-btn { border-radius: var(--winery-radius-control); }\n");
  write(root, "showcase/src/App.jsx", "export default function App() { return <Button>保存变更</Button>; }\n");
  write(root, "components/react/button.jsx", "export function Button({ children }) { return <button>{children}</button>; }\n");
  return root;
}

const errorsFor = (report, rule) => report.findings.filter((f) => f.rule === rule && f.severity === "error");

describe("离线设计规则审计", () => {
  it("真实仓库 12 条规则全部通过，0 error", () => {
    const report = auditDesignRules();
    expect(Object.keys(RULES)).toHaveLength(12);
    expect(report.findings).toEqual([]);
    expect(report.summary.errors).toBe(0);
  });

  it("干净夹具基线 0 error", () => {
    expect(auditDesignRules(baseFixture()).findings).toEqual([]);
  });

  it("WUI-001：组件 CSS 新增 !important 会被拦", () => {
    const root = baseFixture();
    write(root, "components/css/button.css", ".wui-btn { color: red !important; }");
    expect(errorsFor(auditDesignRules(root), "WUI-001").length).toBeGreaterThan(0);
  });

  it("WUI-002：普通面板使用 backdrop-filter 会被拦，浮层允许", () => {
    const root = baseFixture();
    write(root, "components/css/panel.css", ".wui-panel { backdrop-filter: blur(8px); }");
    expect(errorsFor(auditDesignRules(root), "WUI-002").length).toBe(1);
    write(root, "components/css/modal.css", ".wui-modal { backdrop-filter: blur(8px); }");
    expect(errorsFor(auditDesignRules(root), "WUI-002").length).toBe(1);
  });

  it("WUI-003：核心交互控件全大写会被拦，子标签不拦", () => {
    const root = baseFixture();
    write(root, "components/css/button.css", ".wui-btn { text-transform: uppercase; }");
    expect(errorsFor(auditDesignRules(root), "WUI-003").length).toBe(1);
    write(root, "components/css/button.css", ".wui-btn__badge { text-transform: uppercase; }");
    expect(errorsFor(auditDesignRules(root), "WUI-003").length).toBe(0);
  });

  it("WUI-004：含动画但缺少 prefers-reduced-motion 会被拦", () => {
    const root = baseFixture();
    write(root, "components/css/spin.css", "@keyframes spin { to { transform: rotate(1turn); } } .wui-spin { animation: spin 1s linear infinite; }");
    expect(errorsFor(auditDesignRules(root), "WUI-004").length).toBe(1);
    write(root, "components/css/spin.css", "@keyframes spin { to { transform: rotate(1turn); } } @media (prefers-reduced-motion: reduce) { .wui-spin { animation: none; } }");
    expect(errorsFor(auditDesignRules(root), "WUI-004").length).toBe(0);
  });

  it("WUI-005：L0 速查卡超过 2560 字节会被拦", () => {
    const root = baseFixture();
    write(root, "docs/ai/start.md", "## 五条红线\n## MCP 工具\n" + "a".repeat(2600));
    expect(errorsFor(auditDesignRules(root), "WUI-005").length).toBe(1);
  });

  it("WUI-006：DESIGN.md 生成区块过期会被拦", () => {
    const root = baseFixture();
    const design = readFileSync(join(root, "DESIGN.md"), "utf8");
    write(root, "DESIGN.md", design.replace(/共 \d+ 个变量名/, "共 1 个变量名"));
    expect(errorsFor(auditDesignRules(root), "WUI-006").length).toBe(1);
  });

  it("WUI-007：展示页新增 01 · 装饰编号眉题会被拦", () => {
    const root = baseFixture();
    write(root, "showcase/src/NewPage.jsx", "export default () => <div><span>01 · 特性</span><h2>标题</h2></div>;");
    expect(errorsFor(auditDesignRules(root), "WUI-007").length).toBe(1);
  });

  it("WUI-008：展示页营销套话与占位公司会被拦", () => {
    const root = baseFixture();
    write(root, "showcase/src/NewPage.jsx", "export default () => <p>Elevate your workflow with Acme Corp</p>;");
    expect(errorsFor(auditDesignRules(root), "WUI-008").length).toBe(2);
  });

  it("WUI-009：组件写死无信息按钮文本会被拦", () => {
    const root = baseFixture();
    write(root, "components/react/dialog.jsx", "export default () => <button>确定</button>;");
    expect(errorsFor(auditDesignRules(root), "WUI-009").length).toBe(1);
  });

  it("WUI-010：某主题漏定义变量会被拦", () => {
    const root = baseFixture();
    write(root, "tokens/dist/wineryui.css", THEME_BLOCK("editorial") + THEME_BLOCK("dark-console").replace("  --winery-surface: #ffffff;\n", ""));
    expect(errorsFor(auditDesignRules(root), "WUI-010").length).toBe(1);
  });

  it("WUI-011：密度覆盖块顺手改颜色会被拦", () => {
    const root = baseFixture();
    write(root, "tokens/compatibility.css", '[data-winery-density="compact"] { --winery-layout-density-scale: 0.85; --winery-surface: #000; }\n');
    expect(errorsFor(auditDesignRules(root), "WUI-011").length).toBe(1);
  });

  it("WUI-012：嵌套圆角不满足同心收缩关系会被拦", () => {
    const root = baseFixture();
    write(root, "tokens/dist/wineryui.css", THEME_BLOCK("editorial").replace("--winery-radius-nested: 6px", "--winery-radius-nested: 10px"));
    expect(errorsFor(auditDesignRules(root), "WUI-012").length).toBe(1);
  });

  it("豁免机制：未登记、超计数、条目失效、TODO 理由均失败", () => {
    const root = baseFixture();
    write(root, "components/css/button.css", ".wui-btn { color: red !important; }");
    const ap = "scripts/audit-design-rules.allowlist.json";
    // 未登记
    expect(errorsFor(auditDesignRules(root), "WUI-001").length).toBe(1);
    // TODO 理由（违规未豁免 + 理由含 TODO 各报一条）
    write(root, ap, JSON.stringify({ "WUI-001": { "components/css/button.css": { count: 1, reason: "TODO" } } }));
    expect(errorsFor(auditDesignRules(root), "WUI-001").length).toBeGreaterThanOrEqual(1);
    // 超计数（超出登记上限报一条）
    write(root, ap, JSON.stringify({ "WUI-001": { "components/css/button.css": { count: 0, reason: "已审阅" } } }));
    expect(errorsFor(auditDesignRules(root), "WUI-001").length).toBe(1);
    // 合法豁免
    write(root, ap, JSON.stringify({ "WUI-001": { "components/css/button.css": { count: 1, reason: "已审阅的夹具豁免" } } }));
    expect(auditDesignRules(root).findings).toEqual([]);
    // 条目失效
    write(root, "components/css/button.css", ".wui-btn { color: blue; }");
    expect(errorsFor(auditDesignRules(root), "WUI-001").length).toBe(1);
  });
});
