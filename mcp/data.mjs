// WineryUI MCP 数据层：只读、进程内缓存、仓库内路径白名单。
// 不写文件、不联网、不执行仓库脚本；动效目录是纯数据模块，只做 import。
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// 仓库根定位：优先用本模块路径（node 直接运行时是 file URL），
// 被测试运行器改写后回落到 cwd 并向上找 components/registry.json，
// 这样客户端从仓库子目录启动服务端也能定位。
function findRoot() {
  const candidates = [];
  try {
    const url = import.meta.url;
    if (typeof url === 'string' && url.indexOf('file:') === 0) {
      candidates.push(resolve(fileURLToPath(new URL('..', url))));
    }
  } catch (e) {
    // 非 file URL 时忽略，改用 cwd
  }
  let dir = process.cwd();
  for (let i = 0; i < 6; i += 1) {
    candidates.push(dir);
    const parent = resolve(dir, '..');
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
  for (const candidate of candidates) {
    if (existsSync(join(candidate, 'components/registry.json'))) {
      return candidate;
    }
  }
  return candidates[0];
}

export const ROOT = findRoot();
const REAL_ROOT = realpathSync(ROOT);

export const MAX_FILE_BYTES = 512 * 1024;

const ALLOWED_PREFIXES = ['components/', 'tokens/', 'docs/', 'showcase/src/', 'styles/', 'rules/'];
const ALLOWED_FILES = ['llms.txt', 'DESIGN.md', 'AGENTS.md', 'README.md', 'package.json'];

const jsonCache = new Map();

export function resolveRepoPath(rel) {
  if (typeof rel !== 'string' || rel.length === 0) {
    throw new Error('path 必须是非空字符串');
  }
  if (rel.indexOf('\0') !== -1) {
    throw new Error('path 含非法字符');
  }
  const posix = rel.split('\\').join('/');
  if (isAbsolute(rel) || posix.charAt(0) === '/') {
    throw new Error('path 必须是仓库相对路径，不能是绝对路径');
  }
  if (posix.split('/').indexOf('..') !== -1) {
    throw new Error('path 不得包含 ..');
  }
  const abs = resolve(ROOT, posix);
  const back = relative(ROOT, abs).split(sep).join('/');
  if (back === '' || back.indexOf('..') === 0 || isAbsolute(back)) {
    throw new Error('path 越出仓库根目录');
  }
  const allowed =
    ALLOWED_FILES.indexOf(back) !== -1 ||
    ALLOWED_PREFIXES.some(function (p) {
      return back.indexOf(p) === 0;
    });
  if (!allowed) {
    throw new Error(
      'path 不在允许范围；只接受 components/ tokens/ docs/ showcase/src/ styles/ rules/ 下的文件，以及 llms.txt DESIGN.md AGENTS.md README.md package.json'
    );
  }
  return { abs: abs, rel: back };
}

function readVerifiedFile(rel, maxBytes, limitMessage) {
  const target = resolveRepoPath(rel);
  const st = statSync(target.abs);
  if (!st.isFile()) {
    throw new Error('不是普通文件');
  }
  if (st.size > maxBytes) {
    throw new Error(limitMessage);
  }
  const real = realpathSync(target.abs);
  const realRel = relative(REAL_ROOT, real).split(sep).join('/');
  if (realRel === '' || realRel.indexOf('..') === 0 || isAbsolute(realRel)) {
    throw new Error('符号链接指向仓库之外');
  }
  return { path: target.rel, bytes: st.size, text: readFileSync(real, 'utf8') };
}

export function readRepoText(rel) {
  return readVerifiedFile(rel, MAX_FILE_BYTES, '文件超过 512KB 读取上限');
}

// 内部数据文件（AI 索引、契约包、manifest）随组件复核会超过面向工具的 512KB 上限；
// 它们仍走同一路径白名单与符号链接校验，只放宽为内部读取的 16MB 保护阀。
export const MAX_JSON_BYTES = 16 * 1024 * 1024;

export function readJson(rel) {
  if (jsonCache.has(rel)) {
    return jsonCache.get(rel);
  }
  const text = readVerifiedFile(rel, MAX_JSON_BYTES, 'JSON 文件超过 16MB 读取上限').text;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error(rel + ' 不是合法 JSON：' + e.message);
  }
  jsonCache.set(rel, parsed);
  return parsed;
}

export const loadRegistry = function () {
  return readJson('components/registry.json');
};
export const loadManifest = function () {
  return readJson('docs/manifest.json');
};
export const loadIndex = function () {
  return readJson('docs/ai/index.json');
};
export const loadSelection = function () {
  return readJson('docs/ai/selection-index.json');
};
export const loadA2uiCatalog = function () {
  return readJson('docs/ai/a2ui/catalog.json');
};
export const loadContractBundle = function (path) {
  return readJson(path);
};

export function loadComponentTokens(names) {
  const list = Array.isArray(names) ? names : [names];
  let lastError = null;
  for (const name of list) {
    if (typeof name !== 'string' || name === '') {
      continue;
    }
    try {
      return readJson('tokens/components/' + name + '.json');
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('未提供可用的组件名');
}
let motionPromise = null;
export function loadMotion() {
  if (!motionPromise) {
    motionPromise = (async function () {
      const base = await import(pathToFileURL(resolve(ROOT, 'showcase/src/motion-catalog.js')).href);
      const extra = await import(pathToFileURL(resolve(ROOT, 'showcase/src/motion-extra.js')).href);
      return { base: base.MOTION_CATALOG, extra: extra.MOTION_CATALOG };
    })();
  }
  return motionPromise;
}

export function loadTokens() {
  const css = readRepoText('tokens/dist/wineryui.css').text;
  const themes = new Map();
  const blockRe = /\[data-winery-theme="([^"]+)"\]\s*\{([\s\S]*?)\n\}/g;
  let block;
  while ((block = blockRe.exec(css)) !== null) {
    const decls = new Map();
    const declRe = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
    let decl;
    while ((decl = declRe.exec(block[2])) !== null) {
      decls.set(decl[1], decl[2].trim());
    }
    themes.set(block[1], decls);
  }
  const nameSet = new Set();
  themes.forEach(function (decls) {
    decls.forEach(function (_value, key) {
      nameSet.add(key);
    });
  });
  return { themes: themes, names: Array.from(nameSet).sort() };
}
