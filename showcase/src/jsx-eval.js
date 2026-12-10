/**
 * WineryUI Playground — 最小 JSX 转译器 + 运行时求值器。
 * 将用户输入的 JSX 源码转为 React.createElement 调用并执行。
 * 仅支持 Playground 常见场景：元素、自闭合、属性、子节点、片段、展开。
 */

export function transpileJSX(source) {
  let pos = 0;
  const src = source;

  function peek(offset = 0) { return src[pos + offset]; }
  function advance() { return src[pos++]; }
  function eof() { return pos >= src.length; }
  function skipWS() { while (!eof() && /\s/.test(src[pos])) pos++; }

  /** 从 '{' 扫描到配对 '}'，返回内部 JS 源码（不含花括号）。 */
  function parseBracedContent() {
    advance(); // consume '{'
    let depth = 1;
    const start = pos;
    let i = start;
    while (i < src.length && depth > 0) {
      const c = src[i];
      if (c === '"' || c === "'" || c === '`') {
        const q = c; i++;
        while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; }
        i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i += 2; while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
      if (c === '{') depth++;
      if (c === '}') { depth--; if (depth === 0) break; }
      i++;
    }
    const inner = src.slice(start, i);
    pos = i + 1;
    return inner;
  }

  function parseTagName() {
    skipWS();
    let name = '';
    while (!eof() && /[a-zA-Z0-9_$.]/.test(src[pos])) { name += advance(); }
    return name;
  }

  function parseAttributeValue() {
    skipWS();
    if (peek() === '{') return parseBracedContent();
    if (peek() === '"' || peek() === "'") {
      const q = advance();
      let val = '';
      while (!eof() && src[pos] !== q) { val += advance(); }
      advance();
      return JSON.stringify(val);
    }
    return 'true';
  }

  function parseAttributes() {
    const attrs = [];
    while (true) {
      skipWS();
      if (eof() || peek() === '>' || (peek() === '/' && peek(1) === '>')) break;
      if (peek() === '{') {
        const inner = parseBracedContent();
        attrs.push('...' + inner.trim());
        continue;
      }
      let name = '';
      while (!eof() && /[a-zA-Z0-9_\-:.]/.test(src[pos])) { name += advance(); }
      if (!name) break;
      skipWS();
      if (peek() === '=') {
        advance();
        const val = parseAttributeValue();
        attrs.push(JSON.stringify(name) + ': ' + val);
      } else {
        attrs.push(JSON.stringify(name) + ': true');
      }
    }
    return attrs;
  }

  function parseElement() {
    skipWS();
    advance(); // '<'
    // Fragment: <>...</>
    if (peek() === '>') {
      advance();
      const children = parseChildren();
      skipWS();
      // </>
      advance(); advance(); advance();
      return 'React.createElement(React.Fragment, null' + (children ? ', ' + children : '') + ')';
    }
    const tag = parseTagName();
    const attrs = parseAttributes();
    skipWS();
    let selfClosing = false;
    if (peek() === '/') { advance(); selfClosing = true; }
    advance(); // '>'

    const propsStr = attrs.length ? '{ ' + attrs.join(', ') + ' }' : 'null';

    if (selfClosing) {
      return 'React.createElement(' + tag + ', ' + propsStr + ')';
    }

    const children = parseChildren();
    skipWS();
    // </Tag>
    advance(); advance(); // '</'
    while (!eof() && src[pos] !== '>') advance();
    advance(); // '>'

    return 'React.createElement(' + tag + ', ' + propsStr + (children ? ', ' + children : '') + ')';
  }

  function parseChildren() {
    const children = [];
    while (!eof()) {
      if (peek() === '<' && peek(1) === '/') break;
      if (peek() === '<') {
        children.push(parseElement());
      } else if (peek() === '{') {
        const inner = parseBracedContent();
        const trimmed = inner.trim();
        if (trimmed.startsWith('/*') && trimmed.endsWith('*/')) continue;
        if (trimmed) children.push('(' + trimmed + ')');
      } else {
        let text = '';
        while (!eof() && !(peek() === '<' && peek(1) === '/') && peek() !== '<' && peek() !== '{') {
          text += advance();
        }
        const trimmed = text.trim();
        if (trimmed) children.push(JSON.stringify(trimmed));
      }
    }
    return children.join(', ');
  }

  // 顶层：解析整个源码为 JSX 表达式序列
  skipWS();
  const parts = [];
  while (!eof()) {
    skipWS();
    if (eof()) break;
    if (peek() === '<') {
      parts.push(parseElement());
    } else if (peek() === '{') {
      const inner = parseBracedContent();
      const trimmed = inner.trim();
      if (trimmed) parts.push('(' + trimmed + ')');
    } else {
      advance(); // 跳过非 JSX 前缀（如 return、分号）
    }
  }

  if (parts.length === 0) return 'return null;';
  if (parts.length === 1) return 'return ' + parts[0] + ';';
  return 'return React.createElement(React.Fragment, null, ' + parts.join(', ') + ');';
}

/**
 * 创建求值器：给定 React 和组件映射，返回 evaluate(code) 函数。
 * 用户代码被包装在函数组件中，以支持 hooks。
 */
export function createEvaluator(React, components) {
  const componentNames = Object.keys(components);
  return function evaluate(code) {
    const transpiled = transpileJSX(code);
    const fn = new Function("React", "components",
      'const { useState, useEffect, useRef, useMemo, useCallback, Fragment } = React;' +
      'const { ' + componentNames.join(', ') + ' } = components;' +
      'const __PlaygroundComponent = () => { ' + transpiled + ' };' +
      'return React.createElement(__PlaygroundComponent);'
    );
    return fn(React, components);
  };
}
