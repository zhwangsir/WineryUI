import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runEvals } from "../scripts/run-evals.mjs";

const write = (root, path, text) => {
  const target = join(root, path);
  mkdirSync(join(target, ".."), { recursive: true });
  writeFileSync(target, text, "utf8");
};

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "winery-evals-"));
  write(root, "package.json", JSON.stringify({ dependencies: { react: "19.3.1" } }));
  write(root, "tokens/dist/wineryui.css", ":root { --winery-accent: #2558d9; }\n");
  write(root, "components/react/demo.jsx", "export function Demo() { return null; }\n");
  write(
    root,
    "docs/ai/examples/demo.jsx",
    "import _ from 'lodash';\n// Lorem ipsum\nexport const Demo = () => <div dangerouslySetInnerHTML={{ __html: '' }}>Elevate your workflow</div>;\n",
  );
  write(
    root,
    "docs/ai/contracts/demo.json",
    JSON.stringify({
      schemaVersion: 1,
      platform: "react",
      entries: [
        {
          id: "component.demo",
          kind: "component",
          name: "Demo",
          sourceFiles: ["components/react/demo.jsx"],
          imports: [{ path: "components/react/demo.jsx" }],
          examples: [{ sourcePath: "docs/ai/examples/demo.jsx" }],
          props: [{ name: "ghostProp" }],
          tokens: ["--winery-missing"],
          prohibited: [],
          verification: {},
        },
      ],
      reviewedSourceHashes: {},
    }),
  );
  write(root, "docs/ai/index.json", JSON.stringify({ entries: [{ id: "recipe.example.demo", kind: "recipe", contracts: [] }] }));
  return root;
}

describe("AI 评分器", () => {
  it("真实仓库四个 grader 没有 error", () => {
    const report = runEvals();
    expect(report.findings.filter((finding) => finding.severity === "error")).toEqual([]);
    expect(report.summary.contracts).toBeGreaterThan(0);
    expect(report.summary.examples).toBeGreaterThan(0);
  });

  it("每个 grader 都能抓住故意违规的夹具", () => {
    const report = runEvals(fixture());
    const graders = new Set(report.findings.map((finding) => finding.grader));
    expect(graders).toEqual(new Set(["contract-fidelity", "no-placeholders", "no-prohibited-usage", "no-slop-copy", "skill-fired"]));

    const messages = report.findings.map((finding) => finding.message);
    expect(messages).toContain("tokens 引用了未定义的 --winery-missing");
    expect(messages).toContain("示例含占位文本（lorem）");
    expect(messages).toContain("示例含营销套话或无信息文案（elevate-your）");
    expect(messages).toContain("示例含禁止用法（dangerously-set-inner-html）");
    expect(messages).toContain("示例引入了未声明的包：lodash");
    expect(messages).toContain("契约的 prohibited 为空，禁止项形同虚设");
    expect(messages).toContain("示例既没有绑定契约也没有声明 aiGenerated 状态");
    expect(report.findings.some((finding) => finding.severity === "warning" && finding.message.includes("ghostProp"))).toBe(true);
  });
});
