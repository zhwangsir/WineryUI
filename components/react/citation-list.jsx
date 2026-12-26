import { useState } from "react";
import "../css/citation-list.css";

/**
 * WineryUI · CitationList — Agent 引用/来源面板。
 * activeIndex 由外部持有（受控高亮）；maxVisible 控制默认展示条数，超出时由内部“显示更多”按钮展开。
 * 无障碍：每个来源是真实 button；高亮片段拆成文本节点渲染，不使用 dangerouslySetInnerHTML。
 */

const REGEXP_SPECIALS = "\\^$.*+?()[]{}|";

function escapeRegExp(value) {
  return value
    .split("")
    .map((char) => (REGEXP_SPECIALS.includes(char) ? "\\" + char : char))
    .join("");
}

function highlightParts(text, query) {
  const needle = (query || "").trim();
  if (!needle || !text) return [{ text, highlight: false }];
  const re = new RegExp(escapeRegExp(needle), "gi");
  const parts = [];
  let last = 0;
  let match = re.exec(text);
  while (match !== null) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), highlight: false });
    parts.push({ text: match[0], highlight: true });
    last = match.index + match[0].length;
    if (match[0].length === 0) re.lastIndex += 1;
    match = re.exec(text);
  }
  if (last < text.length) parts.push({ text: text.slice(last), highlight: false });
  return parts.length ? parts : [{ text, highlight: false }];
}

export function CitationList({
  citations = [],
  activeIndex,
  onSelect,
  highlightText = "",
  maxVisible = 3,
  className,
  ...rest
}) {
  const [showAll, setShowAll] = useState(false);
  const limit = Number.isFinite(maxVisible) && maxVisible > 0 ? maxVisible : citations.length;
  const visible = showAll ? citations : citations.slice(0, limit);
  const hidden = citations.length - visible.length;

  const rootClass = ["wui-citation-list", className].filter(Boolean).join(" ");

  const renderText = (text) =>
    highlightParts(text, highlightText).map((part, partIndex) =>
      part.highlight ? (
        <mark key={partIndex} className="wui-citation-list__highlight">
          {part.text}
        </mark>
      ) : (
        <span key={partIndex}>{part.text}</span>
      )
    );

  return (
    <div className={rootClass} {...rest}>
      {citations.length === 0 ? (
        <p className="wui-citation-list__empty">暂无引用来源</p>
      ) : (
        <ol className="wui-citation-list__items">
          {visible.map((citation, index) => {
            const isActive = activeIndex !== undefined && activeIndex === index;
            return (
              <li
                key={citation.index ?? index}
                className={[
                  "wui-citation-list__item",
                  isActive && "wui-citation-list__item--active",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <button
                  type="button"
                  className="wui-citation-list__button"
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => onSelect?.(citation, index)}
                >
                  <span className="wui-citation-list__index">{citation.index ?? index + 1}</span>
                  <span className="wui-citation-list__body">
                    <span className="wui-citation-list__title">{renderText(citation.title ?? "")}</span>
                    {citation.snippet ? (
                      <span className="wui-citation-list__snippet">{renderText(citation.snippet)}</span>
                    ) : null}
                    <span className="wui-citation-list__meta">
                      {citation.url ? <span className="wui-citation-list__url">{citation.url}</span> : null}
                      {citation.source ? (
                        <span className="wui-citation-list__source">{citation.source}</span>
                      ) : null}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {hidden > 0 ? (
        <button type="button" className="wui-citation-list__more" onClick={() => setShowAll(true)}>
          {`显示全部 ${citations.length} 条来源`}
        </button>
      ) : null}
    </div>
  );
}

export default CitationList;
