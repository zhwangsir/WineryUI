import { useEffect, useRef } from "react";
import CodeBlock from "./code-block.jsx";
import "../css/streaming-text.css";

/**
 * WineryUI · StreamingText — 流式文本渲染 + 最小 Markdown 子集。
 * 不引入 Markdown 依赖、不使用 dangerouslySetInnerHTML：全部由 React 元素生成。
 * 支持：#~###### 标题、无序/有序列表、粗体/斜体/行内代码、围栏代码块、链接、段落与换行。
 * `onComplete(content)` 在 `streaming` 由 true 变 false 时触发一次。
 */
const INLINE_PATTERN = /(`[^`\n]+`)|(\[[^\]\n]+\]\([^)\s]+\))|(\*\*[^*\n]+\*\*)|(__[^_\n]+__)|(\*[^*\n]+\*)|(_[^_\n]+_)/g;
const FENCE_PATTERN = /^\s*```\s*([\w+-]*)\s*$/;
const FENCE_END_PATTERN = /^\s*```\s*$/;
const HEADING_PATTERN = /^(#{1,6})\s+(.*)$/;
const UNORDERED_PATTERN = /^\s*[-*+]\s+/;
const ORDERED_PATTERN = /^\s*\d+[.)]\s+/;

function isSafeHref(href) {
  return /^(https?:\/\/|mailto:|\/|#)/i.test(href);
}

function parseInline(text) {
  const tokens = [];
  const pattern = new RegExp(INLINE_PATTERN.source, "g");
  let last = 0;
  let match = pattern.exec(text);
  while (match !== null) {
    if (match.index > last) tokens.push({ type: "text", value: text.slice(last, match.index) });
    const raw = match[0];
    if (match[1]) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else if (match[2]) {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(raw);
      if (link && isSafeHref(link[2])) {
        tokens.push({ type: "link", value: link[1], href: link[2] });
      } else {
        tokens.push({ type: "text", value: raw });
      }
    } else if (match[3] || match[4]) {
      tokens.push({ type: "strong", children: parseInline(raw.slice(2, -2)) });
    } else {
      tokens.push({ type: "em", children: parseInline(raw.slice(1, -1)) });
    }
    last = match.index + raw.length;
    match = pattern.exec(text);
  }
  if (last < text.length) tokens.push({ type: "text", value: text.slice(last) });
  return tokens;
}

function parseInlineLines(text) {
  const lines = String(text).split("\n");
  const tokens = [];
  lines.forEach((line, index) => {
    if (index > 0) tokens.push({ type: "break" });
    parseInline(line).forEach((token) => tokens.push(token));
  });
  return tokens;
}

function parseBlocks(content) {
  const lines = String(content).replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const fence = FENCE_PATTERN.exec(line);
    if (fence) {
      const codeLines = [];
      index += 1;
      while (index < lines.length && !FENCE_END_PATTERN.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push({ type: "code", language: fence[1] || "", code: codeLines.join("\n") });
      continue;
    }
    const heading = HEADING_PATTERN.exec(line);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, tokens: parseInline(heading[2]) });
      index += 1;
      continue;
    }
    if (UNORDERED_PATTERN.test(line)) {
      const items = [];
      while (index < lines.length && UNORDERED_PATTERN.test(lines[index])) {
        items.push(parseInline(lines[index].replace(UNORDERED_PATTERN, "")));
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }
    if (ORDERED_PATTERN.test(line)) {
      const items = [];
      while (index < lines.length && ORDERED_PATTERN.test(lines[index])) {
        items.push(parseInline(lines[index].replace(ORDERED_PATTERN, "")));
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }
    const paragraph = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !FENCE_PATTERN.test(lines[index]) &&
      !HEADING_PATTERN.test(lines[index]) &&
      !UNORDERED_PATTERN.test(lines[index]) &&
      !ORDERED_PATTERN.test(lines[index])
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    blocks.push({ type: "paragraph", tokens: parseInlineLines(paragraph.join("\n")) });
  }
  return blocks;
}

function renderInline(tokens, keyPrefix) {
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    if (token.type === "text") return token.value;
    if (token.type === "break") return <br key={key} />;
    if (token.type === "code") {
      return (
        <code key={key} className="wui-streaming-text__inline-code">
          {token.value}
        </code>
      );
    }
    if (token.type === "link") {
      return (
        <a
          key={key}
          className="wui-streaming-text__link"
          href={token.href}
          target="_blank"
          rel="noreferrer noopener"
        >
          {token.value}
        </a>
      );
    }
    if (token.type === "strong") {
      return <strong key={key}>{renderInline(token.children, key)}</strong>;
    }
    return <em key={key}>{renderInline(token.children, key)}</em>;
  });
}

export function StreamingText({
  content = "",
  streaming = false,
  markdown = true,
  onComplete,
  className = "",
  ...rest
}) {
  const wasStreaming = useRef(streaming);

  useEffect(() => {
    if (wasStreaming.current && !streaming) onComplete?.(content);
    wasStreaming.current = streaming;
  }, [streaming, content, onComplete]);

  const blocks = markdown
    ? parseBlocks(content)
    : [{ type: "paragraph", tokens: parseInlineLines(String(content)) }];
  const classes = ["wui-streaming-text", className].filter(Boolean).join(" ");

  return (
    <div
      className={classes}
      aria-live={streaming ? "polite" : undefined}
      aria-busy={streaming || undefined}
      {...rest}
    >
      {blocks.map((block, index) => {
        const key = `block-${index}`;
        if (block.type === "code") {
          return <CodeBlock key={key} code={block.code} language={block.language} />;
        }
        if (block.type === "heading") {
          const Tag = `h${Math.min(block.level, 6)}`;
          return (
            <Tag
              key={key}
              className={`wui-streaming-text__heading wui-streaming-text__heading--${block.level}`}
            >
              {renderInline(block.tokens, key)}
            </Tag>
          );
        }
        if (block.type === "list") {
          const Tag = block.ordered ? "ol" : "ul";
          return (
            <Tag
              key={key}
              className={`wui-streaming-text__list wui-streaming-text__list--${block.ordered ? "ordered" : "unordered"}`}
            >
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-${itemIndex}`} className="wui-streaming-text__list-item">
                  {renderInline(item, `${key}-${itemIndex}`)}
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={key} className="wui-streaming-text__paragraph">
            {renderInline(block.tokens, key)}
          </p>
        );
      })}
      {streaming ? <span className="wui-streaming-text__cursor" aria-hidden="true" /> : null}
    </div>
  );
}

export default StreamingText;
