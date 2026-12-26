// A2UI Basic Catalog v1 函数实现（WineryUI 自己的实现，不含官方代码）。
// 协议来源：a2ui-project/a2ui（Apache-2.0）catalogs/basic/v1/catalog.json，读取日期 2026-12-12。
// 函数名、参数名与返回类型遵循协议；校验函数返回 { valid, message?, severity? }。
// 校验函数不自带 message：A2UI 规定 CheckRule.message 是面向用户的文案，函数返回的 message 会覆盖它。

const isEmpty = (value) =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

export function required(args = {}) {
  return { valid: !isEmpty(args.value) };
}

// A2UI regex 方言：Unicode 模式、无标志、大小写敏感、点号不匹配换行、锚点只匹配整体首尾。
// 反向引用、后行断言、命名分组、Unicode 属性转义与可能灾难性回溯的嵌套量词一律拒绝。
const UNSAFE_PATTERN_SOURCES = [
  /\\[1-9]/,
  /\(\?<[=!]/,
  /\(\?<[A-Za-z_]/,
  /\\p\{/,
  /\([^()]*[+*][^()]*\)[+*]/,
];

export function regex(args = {}) {
  const pattern = args.pattern;
  if (typeof pattern !== 'string' || pattern.length === 0) return { valid: false };
  if ([...pattern].length > 256) return { valid: false };
  if (UNSAFE_PATTERN_SOURCES.some((rule) => rule.test(pattern))) return { valid: false };
  let expression;
  try {
    expression = new RegExp(pattern, 'u');
  } catch {
    return { valid: false };
  }
  return { valid: expression.test(String(args.value ?? '')) };
}

// 长度按 Unicode 码点计，避免中文被算成两个字符。
export function length(args = {}) {
  const size = [...String(args.value ?? '')].length;
  if (args.min !== undefined && size < args.min) return { valid: false };
  if (args.max !== undefined && size > args.max) return { valid: false };
  return { valid: true };
}

export function numeric(args = {}) {
  const value = typeof args.value === 'number' ? args.value : Number(args.value);
  if (!Number.isFinite(value)) return { valid: false };
  if (args.min !== undefined && value < args.min) return { valid: false };
  if (args.max !== undefined && value > args.max) return { valid: false };
  return { valid: true };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

// 实用级邮箱校验，不是 RFC 5322 完整实现；需要严格校验时请用 regex 函数自定义。
export function email(args = {}) {
  return { valid: EMAIL_PATTERN.test(String(args.value ?? '')) };
}

export function resolvePointer(model, pointer) {
  if (pointer === '' || pointer === '/') return model;
  const parts = pointer
    .split('/')
    .slice(1)
    .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));
  let current = model;
  for (const part of parts) {
    if (current === null || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return current;
}

function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let quote = '';
  let buffer = '';
  for (const char of text) {
    if (quote) {
      buffer += char;
      if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      buffer += char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(buffer);
      buffer = '';
      continue;
    }
    buffer += char;
  }
  if (buffer.trim()) parts.push(buffer);
  return parts;
}

function parseValue(raw) {
  const text = raw.trim();
  // 参数里可以再嵌一层插值：value:${/date} 或 value:${formatDate(...)}。
  if (text.startsWith('$' + '{')) {
    const close = findClosing(text, text.indexOf('{'));
    if (close !== text.length - 1) throw new Error('A2UI formatString：表达式括号不匹配：' + text);
    return parseExpression(text.slice(2, close));
  }
  if ((text.startsWith("'") && text.endsWith("'")) || (text.startsWith('"') && text.endsWith('"'))) {
    return { literal: text.slice(1, -1) };
  }
  if (text === 'true') return { literal: true };
  if (text === 'false') return { literal: false };
  if (text === 'null') return { literal: null };
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return { literal: Number(text) };
  if (/^[A-Za-z_$][\w$]*\(/.test(text)) return { call: parseCall(text) };
  return { path: text };
}

function parseCall(expression) {
  const open = expression.indexOf('(');
  const close = open === -1 ? -1 : findClosing(expression, open, '(', ')');
  if (open === -1 || close === -1 || close !== expression.length - 1) {
    throw new Error('A2UI formatString：函数调用缺少括号：' + expression);
  }
  const name = expression.slice(0, open).trim();
  const inner = expression.slice(open + 1, close);
  const args = {};
  for (const part of splitTopLevel(inner)) {
    const separator = part.indexOf(':');
    if (separator === -1) throw new Error('A2UI formatString：函数参数必须具名：' + part.trim());
    args[part.slice(0, separator).trim()] = parseValue(part.slice(separator + 1));
  }
  return { name, args };
}

function parseExpression(expression) {
  const text = expression.trim();
  if (/^[A-Za-z_$][\w$]*\(/.test(text)) return { call: parseCall(text) };
  return { path: text };
}

function evaluate(node, context) {
  if ('literal' in node) return node.literal;
  if ('path' in node) {
    const raw = node.path;
    if (raw.startsWith('/')) return resolvePointer(context.dataModel ?? {}, raw);
    return resolvePointer(context.scope ?? context.dataModel ?? {}, '/' + raw);
  }
  const fn = (context.functions ?? {})[node.call.name];
  if (typeof fn !== 'function') throw new Error('A2UI formatString：未知函数 ' + node.call.name);
  const args = {};
  for (const [key, value] of Object.entries(node.call.args)) args[key] = evaluate(value, context);
  return fn(args, context);
}

function stringify(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

// 从 start 处的左括号出发，返回配对右括号的下标；引号内的括号不计，需要按深度嵌套。
function findClosing(text, start, open = '{', close = '}') {
  let depth = 0;
  let quote = '';
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (quote) {
      if (char === '\\') index += 1;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close) {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

// formatString：美元符加大括号的插值；表达式可以是 JSON Pointer 路径或具名参数的函数调用。
// 反斜杠加美元符加大括号转义为字面量；未解析的路径渲染为空串，未知函数抛错（属于编程错误）。
export function formatString(args = {}, context = {}) {
  const text = String(args.value ?? '');
  const marker = '$' + '{';
  // 嵌套调用要能直接找到同批函数，不依赖调用方是否传了 functions。
  const scope = { ...context, functions: { ...FUNCTIONS, ...(context.functions ?? {}) } };
  let out = '';
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '\\' && text.startsWith(marker, index + 1)) {
      out += marker;
      index += 2;
      continue;
    }
    if (text.startsWith(marker, index)) {
      const end = findClosing(text, index + 1);
      if (end === -1) {
        out += text.slice(index);
        break;
      }
      out += stringify(evaluate(parseExpression(text.slice(index + 2, end)), scope));
      index = end;
      continue;
    }
    out += text[index];
  }
  return out;
}

function decimalsFor(value, decimals) {
  if (decimals !== undefined && decimals !== null) return Number(decimals);
  return Number.isInteger(value) ? 0 : 2;
}

export function formatNumber(args = {}, context = {}) {
  const value = Number(args.value);
  if (!Number.isFinite(value)) return '';
  const digits = decimalsFor(value, args.decimals);
  return new Intl.NumberFormat(context.locale, {
    useGrouping: args.grouping !== false,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatCurrency(args = {}, context = {}) {
  const value = Number(args.value);
  if (!Number.isFinite(value) || typeof args.currency !== 'string' || args.currency.length === 0) return '';
  const digits = decimalsFor(value, args.decimals);
  return new Intl.NumberFormat(context.locale, {
    style: 'currency',
    currency: args.currency,
    useGrouping: args.grouping !== false,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

const NAME_CACHE = { month: { long: {}, short: {} }, weekday: { long: {}, short: {} } };

function localeName(kind, width, date, locale) {
  const key = String(locale ?? '') + '|' + width;
  if (!NAME_CACHE[kind][width][key]) {
    NAME_CACHE[kind][width][key] = new Intl.DateTimeFormat(locale, { [kind]: width });
  }
  return NAME_CACHE[kind][width][key].format(date);
}

const DATE_TOKENS = ['yyyy', 'yy', 'MMMM', 'MMM', 'MM', 'M', 'dd', 'd', 'EEEE', 'E', 'HH', 'H', 'hh', 'h', 'mm', 'ss', 'a'];
const pad = (value) => String(value).padStart(2, '0');

// Unicode TR35 子集：yyyy/yy、M/MM/MMM/MMMM、d/dd、E/EEEE、H/HH、h/hh、mm、ss、a；单引号内为字面量。
export function formatDate(args = {}, context = {}) {
  const date = args.value instanceof Date ? args.value : new Date(args.value);
  if (Number.isNaN(date.getTime())) return '';
  const pattern = String(args.format ?? '');
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const render = {
    yyyy: () => String(date.getFullYear()),
    yy: () => String(date.getFullYear()).slice(-2),
    MMMM: () => localeName('month', 'long', date, context.locale),
    MMM: () => localeName('month', 'short', date, context.locale),
    MM: () => pad(date.getMonth() + 1),
    M: () => String(date.getMonth() + 1),
    dd: () => pad(date.getDate()),
    d: () => String(date.getDate()),
    EEEE: () => localeName('weekday', 'long', date, context.locale),
    E: () => localeName('weekday', 'short', date, context.locale),
    HH: () => pad(hours24),
    H: () => String(hours24),
    hh: () => pad(hours12),
    h: () => String(hours12),
    mm: () => pad(date.getMinutes()),
    ss: () => pad(date.getSeconds()),
    a: () => (hours24 < 12 ? 'AM' : 'PM'),
  };
  let out = '';
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    if (char === "'") {
      const end = pattern.indexOf("'", index + 1);
      if (end === -1) {
        out += pattern.slice(index + 1);
        break;
      }
      out += pattern.slice(index + 1, end);
      index = end;
      continue;
    }
    const token = DATE_TOKENS.find((candidate) => pattern.startsWith(candidate, index));
    if (token) {
      out += render[token]();
      index += token.length - 1;
      continue;
    }
    out += char;
  }
  return out;
}

// CLDR 复数类别由 Intl.PluralRules 决定；英文只会产生 one/other，zero 不会命中。
export function pluralize(args = {}, context = {}) {
  const value = Number(args.value);
  if (!Number.isFinite(value)) return String(args.other ?? '');
  const category = new Intl.PluralRules(context.locale).select(value);
  const table = { zero: args.zero, one: args.one, two: args.two, few: args.few, many: args.many, other: args.other };
  return table[category] ?? args.other ?? '';
}

// 需要用户激活；无返回值。浏览器外调用是空操作。
export function openUrl(args = {}) {
  const url = typeof args.url === 'string' ? args.url : String(args.url ?? '');
  if (!url) return;
  const view = globalThis.window;
  if (view && typeof view.open === 'function') view.open(url, '_blank', 'noopener,noreferrer');
}

const truthy = (value) =>
  value && typeof value === 'object' && 'valid' in value ? Boolean(value.valid) : Boolean(value);

export function and(args = {}) {
  return (args.values ?? []).every(truthy);
}

export function or(args = {}) {
  return (args.values ?? []).some(truthy);
}

export function not(args = {}) {
  return !truthy(args.value);
}

export const FUNCTIONS = {
  required,
  regex,
  length,
  numeric,
  email,
  formatString,
  formatNumber,
  formatCurrency,
  formatDate,
  pluralize,
  openUrl,
  and,
  or,
  not,
};

export function callFunction(name, args = {}, context = {}) {
  const fn = FUNCTIONS[name];
  if (typeof fn !== 'function') throw new Error('未知的 A2UI 函数：' + name);
  return fn(args, { ...context, functions: { ...FUNCTIONS, ...(context.functions ?? {}) } });
}

// A2UI 的 CheckRule 强制规则：boolean 与 ValidationResult 都能作为 condition。
export function coerceCheckResult(result, fallbackMessage) {
  if (result && typeof result === 'object' && 'valid' in result) {
    if (result.valid) return { valid: true };
    return {
      valid: false,
      message: result.message ?? fallbackMessage,
      severity: result.severity ?? 'error',
    };
  }
  if (result) return { valid: true };
  return { valid: false, message: fallbackMessage, severity: 'error' };
}
