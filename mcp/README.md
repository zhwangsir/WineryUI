# WineryUI MCP 服务端

给编码代理的只读入口：把仓库里真实的组件契约、选型索引、设计令牌和源码暴露成 MCP 工具与资源。
零依赖（只用 Node 内置模块），不写文件、不联网、不执行仓库脚本。

## 启动

    node mcp/server.mjs
    npm run mcp
    node mcp/server.mjs --version
    node mcp/server.mjs --help

stdio 传输：客户端把本进程作为子进程启动，从 stdin 读 JSON-RPC 消息（一行一条、不含换行），向 stdout 写响应。
stdout 只会出现 JSON-RPC 消息，日志一律走 stderr；stdin 关闭即退出。

## 接入客户端

通用配置形态如下，路径按仓库实际位置替换。各客户端的配置文件位置与字段名以它们自己的文档为准；
本仓库只按 stdio 传输实现，没有对具体客户端做过端到端实测。

    {
      "mcpServers": {
        "wineryui": {
          "command": "node",
          "args": ["/Volumes/NAS/WineryUI/mcp/server.mjs"]
        }
      }
    }

## 协议

- 现代 2026-07-28：无握手，每个请求在 params._meta 里带 io.modelcontextprotocol/protocolVersion；结果必须带 resultType；实现 server/discover。
- 旧代 2025-11-25 / 2025-06-18 / 2024-11-05：initialize 握手，结果不带 resultType。
- 不支持的现代版本返回 -32022，并在 data.supported 列出可用版本。
- 未知方法 -32601；未知工具与畸形请求 -32602；工具执行错误用 isError: true 加可自行纠正的说明。

## 工具（10 个，全部只读）

| 工具 | 用途 | 关键参数 |
|---|---|---|
| list_components | 列出全部已登记组件、分类、契约状态与平台覆盖 | category / contractStatus / platform / limit |
| get_component | 读单个组件的选型语义、manifest API、平台契约、源码路径与组件令牌 | name / platform |
| select_component | 按场合、语气、视觉重量或关键词挑组件，多条件是「且」 | occasion / tone / visualWeight / keyword / limit |
| search | 在选型索引各字段做子串检索，返回命中字段 | query / limit |
| get_component_source | 读仓库内真实源码文件 | path |
| list_tokens | 列出 81 个 --winery-* 变量及五个主题下的取值 | prefix / theme |
| get_component_tokens | 读由组件 CSS 派生的局部变量与语义令牌 | name |
| list_motion | 列出动效目录与 C 批 fx- 动效，含选择器、触发、令牌与契约状态 | kind |
| get_a2ui_mapping | 读 A2UI Basic Catalog v1 的映射状态与缺口 | status |
| get_install_plan | 给出接入某个组件要拷的文件、导入语句、必需上下文与禁止项 | name / platform |

## 资源（5 个）

只暴露小体积入口文档；docs/ai/index.json（约 395KB）与 docs/manifest.json（约 300KB）不作为资源暴露，
改由工具做结构化查询，避免一次性灌进模型上下文。

- winery://docs/ai/start.md（L0 速查卡，≤2.5KB，建议先读）
- winery://llms.txt
- winery://docs/ai/README.md
- winery://DESIGN.md
- winery://AGENTS.md

## 安全边界

- 只读：不写文件、不改仓库状态、不发起 JSON-RPC 请求。
- 路径白名单：只接受 components/ tokens/ docs/ showcase/src/ styles/ rules/ 下的文件，以及 llms.txt、DESIGN.md、AGENTS.md、README.md、package.json。
- 拒绝绝对路径、含 .. 的路径、指向仓库外的符号链接，以及超过 512KB 的文件。
- 不宣称存在可安装的 WineryUI npm 包；get_install_plan 明确要求拷源码。

## 验证

    npx vitest run tests/mcp-server.test.js

41 项，覆盖双代协议形状、错误码、通知、四个资源、十个工具的数据正确性、路径拒绝与一次真实 stdio 子进程往返。
这些断言只证明协议形状与数据读取正确，不证明浏览器、设备、辅助技术或 AI 生成复现已通过。

## 已知边界

- 全部已登记组件（当前 88 个）的 React / Vue 契约均已复核（contractStatus 为 contract-reviewed）；请求没有契约的平台（如大多数组件的 vanilla / flutter）时，get_component 会返回 contractNote，get_install_plan 会给出警告。
- other-platforms.json 里 vanilla 与 flutter 共用同一个 id，服务端按平台字段或源码目录区分。
- 动效目录通过 import 读取两个纯数据模块（motion-catalog.js 与 motion-extra.js），不执行任何演示函数。
