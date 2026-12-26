import { describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHandler, MODERN_VERSIONS, LEGACY_VERSIONS, DEFAULT_LEGACY_VERSION } from '../mcp/protocol.mjs';
import { TOOLS } from '../mcp/tools.mjs';
import { RESOURCES } from '../mcp/resources.mjs';

// 这里的断言只证明协议形状与数据读取正确，
// 不证明浏览器、设备、辅助技术或 AI 生成复现已通过。

const handle = createHandler();

const META = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientInfo': { name: 'vitest', version: '0' },
  'io.modelcontextprotocol/clientCapabilities': {},
};

const modern = (method, params) =>
  handle({ jsonrpc: '2.0', id: 1, method, params: Object.assign({ _meta: META }, params || {}) });
const legacy = (method, params) => handle({ jsonrpc: '2.0', id: 1, method, params: params || {} });

async function callTool(name, args) {
  const res = await modern('tools/call', { name, arguments: args || {} });
  return { res, isError: res.result.isError, text: res.result.content[0].text };
}

async function callJson(name, args) {
  const r = await callTool(name, args);
  expect(r.isError).toBe(false);
  return JSON.parse(r.text);
}

describe('协议层：现代（2026-07-28）', () => {
  it('server/discover 返回 DiscoverResult：resultType、supportedVersions、capabilities、serverInfo', async () => {
    const res = await modern('server/discover');
    expect(res.error).toBeUndefined();
    expect(res.result.resultType).toBe('complete');
    expect(res.result.supportedVersions).toEqual(MODERN_VERSIONS);
    expect(res.result.capabilities).toEqual({ tools: {}, resources: {} });
    expect(res.result._meta['io.modelcontextprotocol/serverInfo'].name).toBe('wineryui');
    expect(typeof res.result.instructions).toBe('string');
  });

  it('不带 _meta 的 server/discover 探测也返回 DiscoverResult', async () => {
    const res = await legacy('server/discover');
    expect(res.error).toBeUndefined();
    expect(res.result.supportedVersions).toEqual(MODERN_VERSIONS);
  });

  it('不支持的现代协议版本返回 -32022 并列出 supported', async () => {
    const res = await handle({
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/list',
      params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '1900-01-01' } },
    });
    expect(res.error.code).toBe(-32022);
    expect(res.error.data.supported).toEqual(MODERN_VERSIONS);
    expect(res.error.data.requested).toBe('1900-01-01');
  });

  it('现代结果一律带 resultType', async () => {
    for (const method of ['tools/list', 'resources/list', 'ping']) {
      const res = await modern(method);
      expect(res.result.resultType).toBe('complete');
    }
  });

  it('tools/list 顺序稳定，两次调用深比较相等', async () => {
    const a = await modern('tools/list');
    const b = await modern('tools/list');
    expect(a.result.tools).toEqual(b.result.tools);
    expect(a.result.tools.map((t) => t.name)).toEqual(TOOLS.map((t) => t.name));
  });
});

describe('协议层：旧代握手', () => {
  it('initialize 回显客户端版本，且不带 resultType', async () => {
    const res = await legacy('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'x', version: '0' } });
    expect(res.result.protocolVersion).toBe('2025-06-18');
    expect('resultType' in res.result).toBe(false);
    expect(res.result.serverInfo.name).toBe('wineryui');
    expect(res.result.capabilities.tools).toEqual({ listChanged: false });
  });

  it('initialize 未知版本回落到默认旧代版本', async () => {
    const res = await legacy('initialize', { protocolVersion: '1999-01-01' });
    expect(res.result.protocolVersion).toBe(DEFAULT_LEGACY_VERSION);
    expect(LEGACY_VERSIONS).toContain(DEFAULT_LEGACY_VERSION);
  });

  it('旧代请求不带 _meta 也能正常列工具，且结果不带 resultType', async () => {
    const res = await legacy('tools/list');
    expect(res.result.tools.length).toBe(TOOLS.length);
    expect('resultType' in res.result).toBe(false);
  });
});

describe('协议层：错误与通知', () => {
  it('未知方法返回 -32601', async () => {
    const res = await modern('nope/nope');
    expect(res.error.code).toBe(-32601);
  });

  it('未知工具返回 -32602', async () => {
    const res = await modern('tools/call', { name: 'not_a_tool', arguments: {} });
    expect(res.error.code).toBe(-32602);
    expect(res.error.message).toContain('Unknown tool');
  });

  it('tools/call 缺 name 返回 -32602', async () => {
    const res = await modern('tools/call', { arguments: {} });
    expect(res.error.code).toBe(-32602);
  });

  it('通知（无 id）不产生响应', async () => {
    expect(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull();
    expect(await handle({ jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 1 } })).toBeNull();
  });

  it('带 id 的 notifications/* 按未知方法处理，不让客户端挂起', async () => {
    const res = await handle({ jsonrpc: '2.0', id: 5, method: 'notifications/initialized' });
    expect(res.error.code).toBe(-32601);
  });

  it('id 为 null 或缺 jsonrpc 返回 -32600', async () => {
    expect((await handle({ jsonrpc: '2.0', id: null, method: 'ping' })).error.code).toBe(-32600);
    expect((await handle({ id: 1, method: 'ping' })).error.code).toBe(-32600);
    expect((await handle({ jsonrpc: '2.0', id: 1 })).error.code).toBe(-32600);
  });
});

describe('资源', () => {
  it('resources/list 暴露入口文档', async () => {
    const res = await modern('resources/list');
    expect(res.result.resources.length).toBe(RESOURCES.length);
    expect(res.result.resources.map((r) => r.uri)).toContain('winery://docs/ai/README.md');
  });

  it('resources/read 返回真实文件内容', async () => {
    const res = await modern('resources/read', { uri: 'winery://llms.txt' });
    expect(res.result.contents[0].text).toContain('WineryUI');
    expect(res.result.contents[0].mimeType).toBe('text/plain');
  });

  it('未知 URI 返回 -32602', async () => {
    const res = await modern('resources/read', { uri: 'winery://nope' });
    expect(res.error.code).toBe(-32602);
  });
});

describe('工具定义', () => {
  it('每个工具都有 name / title / description / inputSchema', () => {
    expect(TOOLS.length).toBe(10);
    for (const tool of TOOLS) {
      expect(typeof tool.name).toBe('string');
      expect(typeof tool.title).toBe('string');
      expect(typeof tool.description).toBe('string');
      expect(tool.inputSchema.type).toBe('object');
      expect(tool.inputSchema.additionalProperties).toBe(false);
    }
  });
});

describe('工具：检索与选型', () => {
  it('list_components 返回全部已登记组件', async () => {
    const selection = JSON.parse(readFileSync(resolve(process.cwd(), 'docs/ai/selection-index.json'), 'utf8'));
    const data = await callJson('list_components');
    expect(data.total).toBe(selection.entries.length);
    expect(data.components.length).toBe(selection.entries.length);
  });

  it('list_components 可按分类、契约状态、平台过滤', async () => {
    const selection = JSON.parse(readFileSync(resolve(process.cwd(), 'docs/ai/selection-index.json'), 'utf8'));
    const expectedReviewed = selection.entries.filter((e) => e.contractStatus === 'contract-reviewed').length;
    const reviewed = await callJson('list_components', { contractStatus: 'contract-reviewed' });
    expect(reviewed.total).toBe(expectedReviewed);
    expect(reviewed.total).toBeGreaterThan(0);
    expect(reviewed.components.every((c) => c.contractStatus === 'contract-reviewed')).toBe(true);
    const legacy = await callJson('list_components', { contractStatus: 'legacy-awaiting-contract' });
    expect(reviewed.total + legacy.total).toBe(selection.entries.length);

    const vue = await callJson('list_components', { platform: 'vue' });
    expect(vue.total).toBeGreaterThan(0);
    expect(vue.components.every((c) => c.platforms && c.platforms.vue)).toBe(true);

    const limited = await callJson('list_components', { limit: 3 });
    expect(limited.total).toBe(selection.entries.length);
    expect(limited.components.length).toBe(3);
    expect(limited.returned).toBe(3);
  });

  it('get_component 返回真实契约、导入与源码路径', async () => {
    const data = await callJson('get_component', { name: 'button', platform: 'react' });
    expect(data.id).toBe('component.button');
    expect(data.contract.platform).toBe('react');
    expect(data.contract.props.length).toBeGreaterThan(0);
    expect(data.contract.imports.length).toBeGreaterThan(0);
    expect(data.sourceFiles).toContain('components/react/button.jsx');
    expect(data.registryFiles).toContain('components/vue/button.vue');
    expect(data.componentTokens.semanticTokens.length).toBeGreaterThan(0);
  });

  it('get_component 按平台取对应契约', async () => {
    const data = await callJson('get_component', { name: 'button', platform: 'vue' });
    expect(data.contract.platform).toBe('vue');
  });

  it('get_component 在 other-platforms 包中按平台区分 vanilla 与 flutter', async () => {
    const vanilla = await callJson('get_component', { name: 'button', platform: 'vanilla' });
    const flutter = await callJson('get_component', { name: 'button', platform: 'flutter' });
    expect(vanilla.contract.platform).toBe('vanilla');
    expect(flutter.contract.platform).toBe('flutter');
    expect(vanilla.contract.name).not.toBe(flutter.contract.name);
    expect(flutter.contract.sourceFiles).toContain('components/flutter/button.dart');
    expect(vanilla.contract.sourceFiles).toContain('components/vanilla/patterns.html');
  });

  it('get_component 接受 registryName / 源码名 / 稳定 id / 标题四种写法', async () => {
    for (const name of ['button', 'component.button', 'Button']) {
      const data = await callJson('get_component', { name });
      expect(data.id).toBe('component.button');
    }
  });

  it('get_component 未知组件返回 isError 与可纠正说明', async () => {
    const r = await callTool('get_component', { name: 'nope-component' });
    expect(r.isError).toBe(true);
    expect(r.text).toContain('list_components');
  });

  it('select_component 按场合筛选并按分数排序', async () => {
    const data = await callJson('select_component', { occasion: '表单提交' });
    expect(data.total).toBeGreaterThan(0);
    expect(data.matches.every((m) => m.matched.occasion && m.matched.occasion.length > 0)).toBe(true);
    for (let i = 1; i < data.matches.length; i += 1) {
      expect(data.matches[i - 1].score).toBeGreaterThanOrEqual(data.matches[i].score);
    }
    expect(data.matches[0].notFor).toBeDefined();
  });

  it('select_component 多个条件是「且」关系', async () => {
    const data = await callJson('select_component', { occasion: '表单提交', visualWeight: 'high' });
    expect(data.matches.every((m) => m.visualWeight === 'high')).toBe(true);
  });

  it('select_component 无条件时返回 isError', async () => {
    const r = await callTool('select_component', {});
    expect(r.isError).toBe(true);
  });

  it('search 返回命中字段', async () => {
    const data = await callJson('search', { query: '对话框' });
    expect(data.total).toBeGreaterThan(0);
    expect(data.matches.every((m) => m.matchedFields.length > 0)).toBe(true);
  });

  it('search 空 query 返回 isError', async () => {
    const r = await callTool('search', { query: '   ' });
    expect(r.isError).toBe(true);
  });
});

describe('工具：源码、令牌与动效', () => {
  it('get_component_source 读取允许范围内的真实文件', async () => {
    const data = await callJson('get_component_source', { path: 'components/react/button.jsx' });
    expect(data.path).toBe('components/react/button.jsx');
    expect(data.text).toContain('wui-btn');
  });

  it('get_component_source 拒绝路径穿越、绝对路径与白名单外目录', async () => {
    for (const path of ['../../etc/passwd', 'components/../../etc/passwd', '/etc/passwd', 'scripts/validate-tokens.js', 'package-lock.json']) {
      const r = await callTool('get_component_source', { path });
      expect(r.isError).toBe(true);
    }
  });

  it('list_tokens 返回 87 个变量与五个主题', async () => {
    const data = await callJson('list_tokens');
    expect(data.total).toBe(87);
    expect(data.themes.sort()).toEqual(['cool-blue', 'dark-console', 'editorial', 'minimal-mono', 'warm-amber']);
    const accent = data.tokens.find((t) => t.name === '--winery-accent');
    expect(Object.keys(accent.values).length).toBe(5);
  });

  it('list_tokens 支持前缀与主题过滤，未知主题返回 isError', async () => {
    const prefixed = await callJson('list_tokens', { prefix: '--winery-text' });
    expect(prefixed.total).toBeGreaterThan(0);
    expect(prefixed.tokens.every((t) => t.name.indexOf('--winery-text') === 0)).toBe(true);

    const themed = await callJson('list_tokens', { theme: 'editorial' });
    expect(themed.tokens.every((t) => Object.keys(t.values).length <= 1)).toBe(true);

    const r = await callTool('list_tokens', { theme: 'nope' });
    expect(r.isError).toBe(true);
  });

  it('get_component_tokens 返回局部变量与语义令牌', async () => {
    const data = await callJson('get_component_tokens', { name: 'button' });
    expect(data.component).toBe('button');
    expect(Object.keys(data.tokens.localTokens).length).toBeGreaterThan(0);
    expect(data.tokens.semanticTokens).toContain('--winery-accent');
  });

  it('get_component_tokens 未知组件返回 isError', async () => {
    const r = await callTool('get_component_tokens', { name: 'nope' });
    expect(r.isError).toBe(true);
  });

  it('list_motion 返回动效目录与 C 批动效，可按 kind 过滤', async () => {
    const all = await callJson('list_motion');
    expect(all.total).toBe(31);
    const micro = await callJson('list_motion', { kind: 'micro' });
    expect(micro.total).toBe(12);
    const marquee = await callJson('list_motion', { kind: 'marquee' });
    expect(marquee.total).toBe(1);
  });

  it('get_a2ui_mapping 返回映射状态并可按状态过滤', async () => {
    const all = await callJson('get_a2ui_mapping');
    expect(all.counts.mapped).toBe(8);
    expect(all.counts.components).toBe(18);
    const mapped = await callJson('get_a2ui_mapping', { status: 'mapped' });
    expect(Object.keys(mapped.components).length).toBe(8);
    const r = await callTool('get_a2ui_mapping', { status: 'nope' });
    expect(r.isError).toBe(true);
  });
});

describe('工具：接入方案', () => {
  it('get_install_plan 给出要拷的文件、导入与必需上下文', async () => {
    const data = await callJson('get_install_plan', { name: 'row', platform: 'react' });
    expect(data.files).toContain('components/react/row.jsx');
    expect(data.files).toContain('components/css/row.css');
    expect(data.imports.length).toBeGreaterThan(0);
    expect(data.requiredContext.length).toBeGreaterThan(0);
    expect(data.tokensCss).toBe('tokens/dist/wineryui.css');
    expect(data.distribution).toContain('不存在可安装的 WineryUI npm 包');
    expect(data.warning).toBeNull();
  });

  it('get_install_plan 对没有契约的平台给出警告', async () => {
    const data = await callJson('get_install_plan', { name: 'row', platform: 'flutter' });
    expect(data.contractStatus).toBe('contract-reviewed');
    expect(typeof data.warning).toBe('string');
    expect(data.imports).toBeNull();
  });
});

describe('stdio 集成', () => {
  it('每行都是合法 JSON-RPC，通知无响应，stdin 关闭后退出', async () => {
    const child = spawn(process.execPath, ['mcp/server.mjs'], { cwd: process.cwd() });
    const lines = [];
    let buf = '';
    let stderr = '';
    child.stdout.on('data', (d) => {
      buf += d.toString();
      let i;
      while ((i = buf.indexOf('\n')) !== -1) {
        lines.push(buf.slice(0, i));
        buf = buf.slice(i + 1);
      }
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });

    const send = (m) => child.stdin.write(JSON.stringify(m) + '\n');
    send({ jsonrpc: '2.0', id: 'a', method: 'server/discover', params: { _meta: META } });
    send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    send({ jsonrpc: '2.0', id: 'b', method: 'tools/list', params: { _meta: META } });
    send({ jsonrpc: '2.0', id: 'c', method: 'tools/call', params: { _meta: META, name: 'list_tokens', arguments: { prefix: '--winery-accent' } } });

    const deadline = Date.now() + 90000;
    while (lines.length < 3 && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50));
    }
    child.stdin.end();
    const code = await new Promise((r) => child.on('exit', r));

    expect(lines.length).toBe(3);
    expect(stderr).toBe('');
    const parsed = lines.map((l) => JSON.parse(l));
    expect(parsed.map((m) => m.id)).toEqual(['a', 'b', 'c']);
    expect(parsed[0].result.supportedVersions).toEqual(MODERN_VERSIONS);
    expect(parsed[1].result.tools.length).toBe(TOOLS.length);
    expect(parsed[2].result.isError).toBe(false);
    expect(code).toBe(0);
  });
});
