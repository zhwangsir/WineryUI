import { useCallback, useEffect, useRef, useState } from "react";
import "../css/affix.css";

/**
 * WineryUI · Affix — 对齐 antd Affix：
 * offsetTop / offsetBottom、target（滚动容器）、onChange(affixed)。
 * 固定时用占位元素保留原布局；滚动与 resize 监听只绑定一次，不随 affixed 变化重绑。
 */
export function Affix({
  offsetTop = 0,
  offsetBottom = null,
  target = null,
  onChange,
  children,
  className = "",
  ...rest
}) {
  const [affixed, setAffixed] = useState(false);
  const [fixedSide, setFixedSide] = useState(null);
  const [fixedStyle, setFixedStyle] = useState({});
  const [placeholderStyle, setPlaceholderStyle] = useState({});
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const frameRef = useRef(0);
  const affixedRef = useRef(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const resolveTarget = useCallback(() => {
    let resolved = null;
    if (typeof target === "function") resolved = target();
    else if (typeof target === "string") resolved = document.querySelector(target);
    else if (target) resolved = target;
    return resolved || window;
  }, [target]);

  const update = useCallback(() => {
    frameRef.current = 0;
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const targetElement = resolveTarget();
    const isWindow = targetElement === window;
    const wrapperRect = wrapper.getBoundingClientRect();
    const targetRect = isWindow
      ? { top: 0, bottom: window.innerHeight }
      : targetElement.getBoundingClientRect();

    let nextSide = null;
    let nextStyle = {};
    if (offsetTop !== null && offsetTop !== undefined && wrapperRect.top - targetRect.top <= offsetTop) {
      nextSide = "top";
      nextStyle = { top: targetRect.top + offsetTop, left: wrapperRect.left, width: wrapperRect.width };
    } else if (offsetBottom !== null && offsetBottom !== undefined && wrapperRect.bottom >= targetRect.bottom - offsetBottom) {
      nextSide = "bottom";
      nextStyle = {
        bottom: window.innerHeight - (targetRect.bottom - offsetBottom),
        left: wrapperRect.left,
        width: wrapperRect.width,
      };
    }
    const nextAffixed = nextSide !== null;

    const wasAffixed = affixedRef.current;
    if (nextAffixed !== wasAffixed) {
      affixedRef.current = nextAffixed;
      setAffixed(nextAffixed);
      onChangeRef.current?.(nextAffixed);
    }

    if (nextAffixed) {
      setFixedStyle(nextStyle);
      setFixedSide(nextSide);
      const width = `${content.offsetWidth}px`;
      const height = `${content.offsetHeight}px`;
      setPlaceholderStyle((previous) =>
        previous.width === width && previous.height === height ? previous : { width, height }
      );
    } else if (wasAffixed) {
      setFixedStyle({});
      setFixedSide(null);
      setPlaceholderStyle({});
    }
  }, [offsetTop, offsetBottom, resolveTarget]);

  const scheduleUpdate = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(update);
  }, [update]);

  useEffect(() => {
    const targetElement = resolveTarget();
    const scrollTarget = targetElement === window ? window : targetElement;
    scrollTarget.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
    return () => {
      scrollTarget.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, [scheduleUpdate, resolveTarget]);

  return (
    <div {...rest} ref={wrapperRef} className={["wui-affix", className].filter(Boolean).join(" ")}>
      {affixed ? <div className="wui-affix__placeholder" style={placeholderStyle} aria-hidden="true" /> : null}
      <div
        ref={contentRef}
        className={[
          "wui-affix__content",
          affixed ? "wui-affix--fixed" : "",
          affixed && fixedSide === "top" ? "wui-affix--top" : "",
          affixed && fixedSide === "bottom" ? "wui-affix--bottom" : "",
        ].filter(Boolean).join(" ")}
        style={affixed ? fixedStyle : undefined}
      >
        {children}
      </div>
    </div>
  );
}

export default Affix;
