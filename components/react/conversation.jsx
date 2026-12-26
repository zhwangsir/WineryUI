import { Children, Fragment, useCallback, useEffect, useRef, useState } from "react";
import "../css/conversation.css";

/**
 * WineryUI · Conversation — 会话滚动容器。
 * 受控：`messages` 数组仅用于「内容变化自动跟随」与空态判定；消息本体由 `children` 或 `messages` 渲染。
 * 滚动只用容器 scrollTop（不使用 scrollIntoView，保证 jsdom 可测）。
 * 用户上滚后停止跟随，底部出现「回到底部」按钮。
 */
const JUMP_THRESHOLD = 24;

export function Conversation({
  messages,
  children,
  loading = false,
  empty,
  autoScroll = true,
  scrollToBottomLabel = "回到底部",
  className = "",
  ...rest
}) {
  const viewportRef = useRef(null);
  const stickRef = useRef(true);
  const [atBottom, setAtBottom] = useState(true);

  const scrollToBottom = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = viewport.scrollHeight;
    stickRef.current = true;
    setAtBottom(true);
  }, []);

  useEffect(() => {
    if (!autoScroll) return;
    const viewport = viewportRef.current;
    if (!viewport || !stickRef.current) return;
    viewport.scrollTop = viewport.scrollHeight;
  }, [messages, children, autoScroll]);

  const handleScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const distance = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    const next = distance <= JUMP_THRESHOLD;
    stickRef.current = next;
    setAtBottom(next);
  }, []);

  const hasMessages = Array.isArray(messages) && messages.length > 0;
  const hasChildren = Children.count(children) > 0;
  const content = hasChildren
    ? children
    : hasMessages
      ? messages.map((item, index) => <Fragment key={index}>{item}</Fragment>)
      : null;

  const classes = ["wui-conversation", className].filter(Boolean).join(" ");

  return (
    <div className={classes} {...rest}>
      <div
        ref={viewportRef}
        className="wui-conversation__viewport"
        role="log"
        aria-live="polite"
        aria-busy={loading || undefined}
        onScroll={handleScroll}
      >
        {content ? (
          <div className="wui-conversation__messages">{content}</div>
        ) : (
          <div className="wui-conversation__empty">{empty}</div>
        )}
        {loading ? (
          <div className="wui-conversation__loading" role="status">加载中…</div>
        ) : null}
      </div>
      {!atBottom ? (
        <button type="button" className="wui-conversation__jump" onClick={scrollToBottom}>
          {scrollToBottomLabel}
        </button>
      ) : null}
    </div>
  );
}

export default Conversation;
