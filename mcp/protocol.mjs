// WineryUI MCP 协议层：JSON-RPC 2.0，双代兼容，无状态。
// 现代（2026-07-28）：每个请求在 params._meta 里带协议版本，结果必须带 resultType。
// 旧代（2025-11-25 及更早）：initialize 握手，结果不带 resultType。
// 本服务端只读：不写文件、不发起 JSON-RPC 请求、不向 stdout 写任何非消息内容。
import { TOOLS, callTool } from './tools.mjs';
import { RESOURCES, readResource } from './resources.mjs';

export const MODERN_VERSIONS = ['2026-07-28'];
export const LEGACY_VERSIONS = ['2025-11-25', '2025-06-18', '2024-11-05'];
export const DEFAULT_LEGACY_VERSION = '2025-06-18';
export const SERVER_INFO = { name: 'wineryui', title: 'WineryUI', version: '0.1.0' };
export const PROTOCOL_VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
export const SERVER_INFO_KEY = 'io.modelcontextprotocol/serverInfo';

export const INSTRUCTIONS =
  'WineryUI 是仓库源码分发的组件库，没有可安装的 npm 包。' +
  '先读资源 winery://docs/ai/README.md 了解检索、选型、组合、生成、验证的流程；' +
  '用 list_components 看清有什么，用 select_component 按场合挑，用 get_component 读真实契约，' +
  '用 get_install_plan 拿到要拷的文件与导入语句，用 get_component_source 读真实源码。' +
  'contractStatus 为 legacy-awaiting-contract 的组件未经契约评审，不要当成已验证 API；' +
  '契约存在也不代表浏览器、设备或辅助技术验收通过。';

function result(id, payload, modern) {
  const body = modern ? Object.assign({ resultType: 'complete' }, payload) : payload;
  return { jsonrpc: '2.0', id: id, result: body };
}

function error(id, code, message, data) {
  const err = { code: code, message: message };
  if (data !== undefined) {
    err.data = data;
  }
  return { jsonrpc: '2.0', id: id === undefined ? null : id, error: err };
}

function discover(id) {
  const meta = {};
  meta[SERVER_INFO_KEY] = SERVER_INFO;
  return {
    jsonrpc: '2.0',
    id: id,
    result: {
      resultType: 'complete',
      supportedVersions: MODERN_VERSIONS,
      capabilities: { tools: {}, resources: {} },
      _meta: meta,
      instructions: INSTRUCTIONS,
    },
  };
}

function initialize(id, params) {
  const requested = params && typeof params.protocolVersion === 'string' ? params.protocolVersion : null;
  const version = requested && LEGACY_VERSIONS.indexOf(requested) !== -1 ? requested : DEFAULT_LEGACY_VERSION;
  return {
    jsonrpc: '2.0',
    id: id,
    result: {
      protocolVersion: version,
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: false, listChanged: false },
      },
      serverInfo: SERVER_INFO,
      instructions: INSTRUCTIONS,
    },
  };
}

export function createHandler() {
  return async function handle(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
      return error(null, -32600, 'Invalid Request：消息必须是 JSON-RPC 对象');
    }
    const id = message.id;
    const method = message.method;
    if (message.jsonrpc !== '2.0' || typeof method !== 'string') {
      return error(id === undefined ? null : id, -32600, 'Invalid Request：缺少 jsonrpc 2.0 或 method');
    }
    if (id === undefined) {
      // 通知：不需要响应。notifications/initialized、notifications/cancelled 等一律静默。
      return null;
    }
    if (id === null) {
      return error(null, -32600, 'Invalid Request：请求 id 不能为 null');
    }

    const params = message.params && typeof message.params === 'object' && !Array.isArray(message.params) ? message.params : {};
    const meta = params._meta && typeof params._meta === 'object' ? params._meta : {};
    const requested = typeof meta[PROTOCOL_VERSION_KEY] === 'string' ? meta[PROTOCOL_VERSION_KEY] : null;
    const modern = requested !== null;

    if (modern && MODERN_VERSIONS.indexOf(requested) === -1) {
      return error(id, -32022, 'Unsupported protocol version', {
        supported: MODERN_VERSIONS,
        requested: requested,
      });
    }

    switch (method) {
      case 'server/discover':
        return discover(id);
      case 'initialize':
        return initialize(id, params);
      case 'ping':
        return result(id, {}, modern);
      case 'tools/list':
        return result(id, { tools: TOOLS }, modern);
      case 'tools/call': {
        const name = params.name;
        if (typeof name !== 'string' || name === '') {
          return error(id, -32602, 'tools/call 缺少 name');
        }
        if (!TOOLS.some(function (t) { return t.name === name; })) {
          return error(id, -32602, 'Unknown tool: ' + name);
        }
        let out;
        try {
          out = await callTool(name, params.arguments);
        } catch (e) {
          out = {
            content: [{ type: 'text', text: '工具执行失败：' + (e && e.message ? e.message : String(e)) }],
            isError: true,
          };
        }
        return result(id, { content: out.content, isError: out.isError }, modern);
      }
      case 'resources/list':
        return result(id, { resources: RESOURCES }, modern);
      case 'resources/read': {
        const uri = params.uri;
        if (typeof uri !== 'string' || uri === '') {
          return error(id, -32602, 'resources/read 缺少 uri');
        }
        let resource;
        try {
          resource = readResource(uri);
        } catch (e) {
          return error(id, -32602, 'Resource not found: ' + uri + '（' + e.message + '）');
        }
        return result(id, { contents: [resource] }, modern);
      }
      default:
        // 通知（无 id）已在上面静默返回；带 id 的 notifications/* 属于未知方法。
        return error(id, -32601, 'Method not found: ' + method);
    }
  };
}
