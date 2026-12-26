// WineryUI MCP 工具层：10 个只读工具，全部基于仓库内真实文件。
// 约定：未知工具与畸形请求由 protocol.mjs 返回 JSON-RPC 错误；
// 这里只负责「工具执行错误」，统一用 isError: true 加可自行纠正的说明。
import {
  loadA2uiCatalog,
  loadComponentTokens,
  loadContractBundle,
  loadIndex,
  loadManifest,
  loadMotion,
  loadRegistry,
  loadSelection,
  loadTokens,
  readRepoText,
} from './data.mjs';

function ok(payload) {
  return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }], isError: false };
}

function fail(message) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

function findEntry(key) {
  const needle = String(key === undefined || key === null ? '' : key).trim().toLowerCase();
  if (!needle) {
    return null;
  }
  return (
    loadSelection().entries.find(function (e) {
      return [e.id, e.name, e.registryName, e.title].some(function (v) {
        return typeof v === 'string' && v.toLowerCase() === needle;
      });
    }) || null
  );
}

// 同一个契约包里可能有多条同 id 条目（other-platforms.json 同时装 vanilla 与 flutter），
// 必须按平台区分：先看条目自带 platform，再看源码目录，最后才在唯一命中时直接采用。
const PLATFORM_SEGMENTS = {
  react: 'components/react/',
  vue: 'components/vue/',
  vanilla: 'components/vanilla/',
  flutter: 'components/flutter/',
};

function pickContractEntry(bundle, id, platform) {
  const matches = (bundle.entries || []).filter(function (e) {
    return e.id === id;
  });
  if (matches.length === 0) {
    return { entry: null, note: '没有 id ' + id };
  }
  let chosen = matches.find(function (e) {
    return e.platform === platform;
  });
  if (!chosen) {
    const segment = PLATFORM_SEGMENTS[platform];
    if (segment) {
      chosen = matches.find(function (e) {
        return Array.isArray(e.sourceFiles) && e.sourceFiles.some(function (f) {
          return f.indexOf(segment) === 0;
        });
      });
    }
  }
  if (!chosen) {
    if (matches.length === 1) {
      chosen = matches[0];
    } else {
      return { entry: null, note: '有 ' + matches.length + ' 条 id ' + id + '，无法按平台 ' + platform + ' 区分' };
    }
  }
  if (chosen.platform === undefined) {
    chosen = Object.assign({}, chosen, { platform: platform });
  }
  return { entry: chosen, note: null };
}

function loadContractFor(entry, platform) {
  const idxEntry = loadIndex().entries.find(function (e) {
    return e.id === entry.id;
  });
  const ref =
    idxEntry && Array.isArray(idxEntry.contracts)
      ? idxEntry.contracts.find(function (c) {
          return c.platform === platform;
        })
      : null;
  if (!ref) {
    return {
      idxEntry: idxEntry || null,
      ref: null,
      contract: null,
      note: '该组件在 ' + platform + ' 平台没有已登记契约',
    };
  }
  try {
    const bundle = loadContractBundle(ref.path);
    const picked = pickContractEntry(bundle, entry.id, platform);
    if (!picked.entry) {
      return { idxEntry: idxEntry, ref: ref, contract: null, note: '契约包 ' + ref.path + '：' + picked.note };
    }
    return { idxEntry: idxEntry, ref: ref, contract: picked.entry, note: null };
  } catch (e) {
    return { idxEntry: idxEntry, ref: ref, contract: null, note: '读取契约包 ' + ref.path + ' 失败：' + e.message };
  }
}

function registryItemFor(entry) {
  return (
    loadRegistry().items.find(function (i) {
      return i.name === entry.registryName || i.name === entry.name;
    }) || null
  );
}

function manifestItemFor(entry) {
  return (
    loadManifest().components.find(function (c) {
      return c.name === entry.registryName || c.name === entry.name;
    }) || null
  );
}

function tokensFor(entry) {
  try {
    return loadComponentTokens([entry.registryName, entry.name]);
  } catch (e) {
    return null;
  }
}

function clampLimit(value, fallback, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    return fallback;
  }
  return Math.min(Math.max(Math.trunc(n), 1), max);
}

export const TOOLS = [
  {
    name: 'list_components',
    title: '列出 WineryUI 组件',
    description:
      '列出全部已登记组件及其分类、契约状态与平台覆盖。用于先看清有什么，再决定读哪一个。',
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', description: '按分类过滤，例如 通用 / 数据展示 / 数据录入 / 布局 / 反馈 / 导航 / AI 对话' },
        contractStatus: {
          type: 'string',
          enum: ['contract-reviewed', 'partial-contract', 'legacy-awaiting-contract'],
          description: '按契约状态过滤。legacy-awaiting-contract 表示未经契约评审，不要当成已验证 API。',
        },
        platform: { type: 'string', enum: ['react', 'vue', 'vanilla', 'flutter'], description: '只保留该平台有源码的组件' },
        limit: { type: 'integer', minimum: 1, maximum: 200, description: '最多返回条数，默认 200' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_component',
    title: '读取单个组件的完整契约',
    description:
      '返回一个组件的选型语义、manifest API、平台契约（props / events / 状态 / tokens / 组合限制 / 禁止项）、源码路径与组件令牌。platform 默认 react。',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: '组件名，可传 registryName（button）、源码名（link）、稳定 id（component.button）或标题（Button）' },
        platform: { type: 'string', enum: ['react', 'vue', 'vanilla', 'flutter'], description: '默认 react' },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'select_component',
    title: '按场合选组件',
    description:
      '用场合、语气、视觉重量或关键词挑组件，返回候选与各自的「不适用场景」。多个条件是「且」关系，全部命中才返回。',
    inputSchema: {
      type: 'object',
      properties: {
        occasion: { type: 'string', description: '适用场合关键词，例如 表单提交、对话框确认' },
        tone: { type: 'string', description: '语气关键词，例如 明确、果断' },
        visualWeight: { type: 'string', enum: ['low', 'medium', 'high'], description: '视觉重量：low 文字线条级 / medium 常规控件 / high 强视觉块' },
        keyword: { type: 'string', description: '在名称、描述、场合、语气、useWhen 中做子串匹配' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: '默认 10' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'search',
    title: '关键词检索',
    description: '在选型索引的名称、标题、描述、分类、场合、语气、不适用场景、useWhen、avoidWhen 中做子串检索，返回命中的字段。',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '检索词，中英文均可' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: '默认 10' },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_component_source',
    title: '读取仓库内源码文件',
    description:
      '按仓库相对路径读取真实源码（组件、令牌、文档、演示源码）。只允许 components/ tokens/ docs/ showcase/src/ styles/ rules/ 与少数根文件，拒绝绝对路径与 ..。',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: '仓库相对路径，例如 components/react/button.jsx' },
      },
      required: ['path'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_tokens',
    title: '列出设计令牌',
    description:
      '列出 tokens/dist/wineryui.css 中真实存在的 87 个 --winery-* 变量及它们在五个主题下的取值。组件 CSS 只能引用这里已存在的变量。',
    inputSchema: {
      type: 'object',
      properties: {
        prefix: { type: 'string', description: '按变量名前缀过滤，例如 --winery-text' },
        theme: { type: 'string', description: '只返回该主题的取值；可选 cool-blue / dark-console / editorial / minimal-mono / warm-amber' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_component_tokens',
    title: '读取组件令牌',
    description: '返回由组件 CSS 派生的令牌文件：局部变量（--wui-<组件>-<用途>）与引用的语义令牌。',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: '组件名，规则同 get_component' },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_motion',
    title: '列出动效与效果条目',
    description:
      '列出动效目录（节奏档、微交互、glass、WebGL、首页动效）与 C 批新增的 fx- 动效，含选择器、触发条件、令牌与契约状态。',
    inputSchema: {
      type: 'object',
      properties: {
        kind: { type: 'string', description: '按 kind 过滤：tier / micro / glass / webgl / home（动效目录），scroll / number / marquee / layout / easing / svg / text（C 批 fx- 动效）' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_a2ui_mapping',
    title: '读取 A2UI 目录映射',
    description: '返回 A2UI Basic Catalog v1 与 WineryUI 的映射状态：mapped / partial / unsupported 及各自缺口。',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['mapped', 'partial', 'unsupported'], description: '只看某一状态的组件' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_install_plan',
    title: '生成组件接入方案',
    description:
      '给出把某个组件接进目标项目所需的全部文件、导入语句、必需上下文、依赖与禁止项。WineryUI 是仓库源码分发，没有可安装的 npm 包，必须拷源码。',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: '组件名，规则同 get_component' },
        platform: { type: 'string', enum: ['react', 'vue'], description: '默认 react' },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
];

const handlers = {
  list_components: function (args) {
    let list = loadSelection().entries;
    if (args.category) {
      list = list.filter(function (e) {
        return e.category === args.category;
      });
    }
    if (args.contractStatus) {
      list = list.filter(function (e) {
        return e.contractStatus === args.contractStatus;
      });
    }
    if (args.platform) {
      list = list.filter(function (e) {
        return Boolean(e.platforms && e.platforms[args.platform]);
      });
    }
    const total = list.length;
    const limit = clampLimit(args.limit, 200, 200);
    return ok({
      total: total,
      returned: Math.min(total, limit),
      components: list.slice(0, limit).map(function (e) {
        return {
          id: e.id,
          name: e.name,
          registryName: e.registryName,
          title: e.title,
          category: e.category,
          description: e.description,
          contractStatus: e.contractStatus,
          platforms: e.platforms,
        };
      }),
    });
  },

  get_component: function (args) {
    const entry = findEntry(args.name);
    if (!entry) {
      return fail('未找到组件 "' + args.name + '"。先用 list_components 看清全部组件名，再传 registryName / 源码名 / 稳定 id / 标题。');
    }
    const platform = args.platform || 'react';
    const loaded = loadContractFor(entry, platform);
    const man = manifestItemFor(entry);
    const reg = registryItemFor(entry);
    return ok({
      id: entry.id,
      name: entry.name,
      registryName: entry.registryName,
      title: entry.title,
      category: entry.category,
      description: entry.description,
      contractStatus: entry.contractStatus,
      platforms: entry.platforms,
      selection: {
        occasion: entry.occasion,
        tone: entry.tone,
        visualWeight: entry.visualWeight,
        notFor: entry.notFor,
        useWhen: entry.useWhen,
        avoidWhen: entry.avoidWhen,
      },
      manifest: man
        ? {
            apiPlatform: man.apiPlatform,
            reviewStatus: man.reviewStatus,
            props: man.props,
            events: man.events,
            slots: man.slots,
            cssVariables: man.cssVariables,
            usage: man.usage,
          }
        : null,
      contract: loaded.contract,
      contractPath: loaded.ref ? loaded.ref.path : null,
      contractNote: loaded.note,
      sourceFiles: loaded.idxEntry ? loaded.idxEntry.sourceFiles : null,
      registryFiles: reg
        ? reg.files.map(function (f) {
            return f.path;
          })
        : null,
      componentTokens: tokensFor(entry),
      verificationNote: '契约存在只代表源码已复核，不代表浏览器、设备、辅助技术或 AI 生成复现已通过；实际状态见 docs/ai/verification.json。',
    });
  },

  select_component: function (args) {
    const filters = ['occasion', 'tone', 'visualWeight', 'keyword'].filter(function (k) {
      return args[k] !== undefined && args[k] !== null && String(args[k]).trim() !== '';
    });
    if (filters.length === 0) {
      return fail('至少给一个筛选条件：occasion / tone / visualWeight / keyword。');
    }
    const keyword = args.keyword ? String(args.keyword).trim().toLowerCase() : null;
    const scored = [];
    loadSelection().entries.forEach(function (e) {
      const matched = {};
      let score = 0;
      if (args.occasion) {
        const hits = (e.occasion || []).filter(function (o) {
          return o.indexOf(args.occasion) !== -1;
        });
        if (hits.length === 0) {
          return;
        }
        matched.occasion = hits;
        score += 3 * hits.length;
      }
      if (args.tone) {
        const hits = (e.tone || []).filter(function (t) {
          return t.indexOf(args.tone) !== -1;
        });
        if (hits.length === 0) {
          return;
        }
        matched.tone = hits;
        score += 2 * hits.length;
      }
      if (args.visualWeight) {
        if (e.visualWeight !== args.visualWeight) {
          return;
        }
        matched.visualWeight = e.visualWeight;
        score += 2;
      }
      if (keyword) {
        const hay = [e.name, e.title, e.description]
          .concat(e.occasion || [], e.tone || [], e.useWhen || [])
          .join('\n')
          .toLowerCase();
        if (hay.indexOf(keyword) === -1) {
          return;
        }
        matched.keyword = true;
        score += 1;
      }
      scored.push({ score: score, entry: e, matched: matched });
    });
    scored.sort(function (a, b) {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.entry.registryName < b.entry.registryName ? -1 : a.entry.registryName > b.entry.registryName ? 1 : 0;
    });
    const limit = clampLimit(args.limit, 10, 50);
    return ok({
      filters: filters,
      total: scored.length,
      returned: Math.min(scored.length, limit),
      matches: scored.slice(0, limit).map(function (s) {
        const e = s.entry;
        return {
          id: e.id,
          name: e.name,
          registryName: e.registryName,
          title: e.title,
          category: e.category,
          description: e.description,
          score: s.score,
          matched: s.matched,
          visualWeight: e.visualWeight,
          notFor: e.notFor,
          contractStatus: e.contractStatus,
        };
      }),
    });
  },

  search: function (args) {
    const query = args.query === undefined || args.query === null ? '' : String(args.query).trim();
    if (!query) {
      return fail('query 不能为空。');
    }
    const needle = query.toLowerCase();
    const hits = [];
    loadSelection().entries.forEach(function (e) {
      const matched = [];
      ['name', 'title', 'description', 'category'].forEach(function (k) {
        if (typeof e[k] === 'string' && e[k].toLowerCase().indexOf(needle) !== -1) {
          matched.push(k);
        }
      });
      ['occasion', 'tone', 'notFor', 'useWhen', 'avoidWhen'].forEach(function (k) {
        if (Array.isArray(e[k]) && e[k].some(function (x) { return String(x).toLowerCase().indexOf(needle) !== -1; })) {
          matched.push(k);
        }
      });
      if (matched.length > 0) {
        hits.push({ score: matched.length, entry: e, matched: matched });
      }
    });
    hits.sort(function (a, b) {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.entry.registryName < b.entry.registryName ? -1 : a.entry.registryName > b.entry.registryName ? 1 : 0;
    });
    const limit = clampLimit(args.limit, 10, 50);
    return ok({
      query: query,
      total: hits.length,
      returned: Math.min(hits.length, limit),
      matches: hits.slice(0, limit).map(function (h) {
        const e = h.entry;
        return {
          id: e.id,
          name: e.name,
          registryName: e.registryName,
          title: e.title,
          category: e.category,
          description: e.description,
          matchedFields: h.matched,
          notFor: e.notFor,
          contractStatus: e.contractStatus,
        };
      }),
    });
  },

  get_component_source: function (args) {
    try {
      const file = readRepoText(args.path);
      return ok({ path: file.path, bytes: file.bytes, text: file.text });
    } catch (e) {
      return fail('无法读取 ' + args.path + '：' + e.message);
    }
  },

  list_tokens: function (args) {
    const loaded = loadTokens();
    const themeNames = Array.from(loaded.themes.keys());
    if (args.theme && !loaded.themes.has(args.theme)) {
      return fail('未知主题 "' + args.theme + '"。可用：' + themeNames.join(' / '));
    }
    let names = loaded.names;
    if (args.prefix) {
      names = names.filter(function (n) {
        return n.indexOf(args.prefix) === 0;
      });
    }
    const tokens = names.map(function (name) {
      const values = {};
      themeNames.forEach(function (theme) {
        if (args.theme && theme !== args.theme) {
          return;
        }
        const decls = loaded.themes.get(theme);
        if (decls.has(name)) {
          values[theme] = decls.get(name);
        }
      });
      return { name: name, values: values };
    });
    return ok({ total: tokens.length, themes: themeNames, tokens: tokens });
  },

  get_component_tokens: function (args) {
    const entry = findEntry(args.name);
    if (!entry) {
      return fail('未找到组件 "' + args.name + '"。先用 list_components 看清全部组件名。');
    }
    const tokens = tokensFor(entry);
    if (!tokens) {
      return fail('组件 ' + entry.registryName + ' 没有派生的令牌文件（tokens/components/ 下无对应 JSON）。');
    }
    return ok({ component: entry.registryName, tokens: tokens });
  },

  list_motion: async function (args) {
    const loaded = await loadMotion();
    let all = loaded.base.concat(loaded.extra);
    if (args.kind) {
      all = all.filter(function (e) {
        return e.kind === args.kind;
      });
    }
    return ok({
      total: all.length,
      entries: all.map(function (e) {
        return {
          id: e.id,
          kind: e.kind,
          name: e.name,
          label: e.label,
          hint: e.hint,
          sourceFiles: e.sourceFiles,
          selectors: e.selectors,
          trigger: e.trigger,
          tokens: e.tokens,
          properties: e.properties,
          contract: e.contract,
        };
      }),
    });
  },

  get_a2ui_mapping: function (args) {
    const cat = loadA2uiCatalog();
    if (args.status && ['mapped', 'partial', 'unsupported'].indexOf(args.status) === -1) {
      return fail('status 只能是 mapped / partial / unsupported。');
    }
    let components = cat.components || {};
    if (args.status) {
      const filtered = {};
      Object.keys(components).forEach(function (name) {
        if (components[name].status === args.status) {
          filtered[name] = components[name];
        }
      });
      components = filtered;
    }
    return ok({
      catalogId: cat.catalogId,
      protocolVersion: cat.protocolVersion,
      counts: cat.counts,
      components: components,
      functions: cat.functions || null,
      note: '映射只说明 A2UI 目录项如何落到 WineryUI 组件，不代表目标平台已验证。',
    });
  },

  get_install_plan: function (args) {
    const entry = findEntry(args.name);
    if (!entry) {
      return fail('未找到组件 "' + args.name + '"。先用 list_components 看清全部组件名。');
    }
    const platform = args.platform || 'react';
    const loaded = loadContractFor(entry, platform);
    const reg = registryItemFor(entry);
    const man = manifestItemFor(entry);
    const files = reg
      ? reg.files.map(function (f) {
          return f.path;
        })
      : loaded.idxEntry
        ? loaded.idxEntry.sourceFiles
        : [];
    const contract = loaded.contract;
    return ok({
      name: entry.registryName,
      title: entry.title,
      platform: platform,
      distribution: '仓库源码分发。根 package.json 为 private，不存在可安装的 WineryUI npm 包；必须把下列文件拷进目标项目。',
      files: files,
      tokensCss: 'tokens/dist/wineryui.css',
      themeAttribute: 'data-winery-theme',
      themes: Array.from(loadTokens().themes.keys()),
      imports: contract ? contract.imports : null,
      requiredContext: contract ? contract.requiredContext : null,
      dependencies: contract ? contract.dependencies : null,
      props: contract ? contract.props : man ? man.props : null,
      events: contract ? contract.events : man ? man.events : null,
      prohibited: contract ? contract.prohibited : null,
      composition: contract ? contract.composition : null,
      contractStatus: entry.contractStatus,
      warning: contract
        ? null
        : '该组件在 ' + platform + ' 平台没有已复核契约，以上信息来自 registry / manifest，未经契约评审，使用前需自行核对源码。',
      verificationNote: '契约存在不代表浏览器、设备或辅助技术验收通过；实际验证状态见 docs/ai/verification.json。',
    });
  },
};

export async function callTool(name, args) {
  const handler = handlers[name];
  if (!handler) {
    throw new Error('未实现的工具：' + name);
  }
  const safeArgs = args && typeof args === 'object' ? args : {};
  return handler(safeArgs);
}
