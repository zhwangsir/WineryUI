# AI 产出评分器（evals）

`scripts/run-evals.mjs` 把契约里的禁止项与同源示例变成可执行的检查。参考 tw93/Kami 的 `evals/` 思路，
但评分对象是「公开资料与示例是否自洽」，**不等于 AI 复现、视觉或设备验收通过**。

| grader | 检查什么 | 级别 |
|---|---|---|
| `contract-fidelity` | 契约声明的 `sourceFiles` / `imports.path` / `examples.sourcePath` 真实存在；`tokens` 里的纯令牌名在 `tokens/dist/wineryui.css` 中有定义；`props` 能在源码里找到实现 | 缺文件/未定义令牌 = error；props 找不到 = warning |
| `no-placeholders` | 示例语料不含 Lorem / Jane Doe / Acme / TODO / FIXME / xxx / 占位 / placeholder | error |
| `no-prohibited-usage` | 示例不含 `dangerouslySetInnerHTML`、硬编码 #hex 颜色、内联 style 对象；不引入 `package.json` 未声明的包；每条契约的 `prohibited` 不得为空 | error |
| `skill-fired` | `docs/ai/index.json` 里每个 `recipe.example.*` 必须绑定契约或显式声明 `aiGenerated` 状态；标记 `contract-reviewed` 的组件必须同时有 react 与 vue 契约 | error |

示例语料 = `docs/ai/examples/**` + `showcase/src/vue/examples/**` + `showcase/src/core-examples.jsx`。

```sh
node scripts/run-evals.mjs          # 人读输出
node scripts/run-evals.mjs --json   # 机器可读报告
```

有 error 时退出码为 1。夹具测试见 `tests/ai-evals.test.js`（故意违规的临时仓库，验证四个 grader 都会触发）。
