// WineryUI MCP 资源层：只暴露小体积的入口文档。
// 大体积 JSON（index.json 约 395KB、manifest.json 约 300KB）不作为资源暴露，
// 改由工具做结构化查询，避免一次性灌进模型上下文。
import { readRepoText } from './data.mjs';

export const RESOURCES = [
  {
    uri: 'winery://docs/ai/start.md',
    name: 'docs/ai/start.md',
    title: 'L0 速查卡',
    description: '最小任务路由：五条红线、核心令牌、最小接入与 MCP 工具索引。',
    mimeType: 'text/markdown',
    path: 'docs/ai/start.md',
  },
  {
    uri: 'winery://llms.txt',
    name: 'llms.txt',
    title: 'WineryUI 入口清单',
    description: '最短入口：先读哪几份文件。',
    mimeType: 'text/plain',
    path: 'llms.txt',
  },
  {
    uri: 'winery://docs/ai/README.md',
    name: 'docs/ai/README.md',
    title: 'AI 使用入口',
    description: '检索、选型、组合、生成、验证的任务流程与运行基线。',
    mimeType: 'text/markdown',
    path: 'docs/ai/README.md',
  },
  {
    uri: 'winery://DESIGN.md',
    name: 'DESIGN.md',
    title: '视觉规范',
    description: '当前 Product Studio 视觉方向与令牌表；frontmatter 由 tokens 生成。',
    mimeType: 'text/markdown',
    path: 'DESIGN.md',
  },
  {
    uri: 'winery://AGENTS.md',
    name: 'AGENTS.md',
    title: '代理工作规则',
    description: '构建与验证规则、真相源、指纹门禁与命令清单。',
    mimeType: 'text/markdown',
    path: 'AGENTS.md',
  },
];

const BY_URI = new Map(
  RESOURCES.map(function (r) {
    return [r.uri, r];
  })
);

export function readResource(uri) {
  const res = BY_URI.get(uri);
  if (!res) {
    throw new Error('未注册的 URI；可用：' + RESOURCES.map(function (r) { return r.uri; }).join(' , '));
  }
  const file = readRepoText(res.path);
  return { uri: res.uri, mimeType: res.mimeType, text: file.text };
}
