import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "../css/carousel.css";

const INDICATOR_POSITIONS = ["bottom", "top", "left", "right"];

/**
 * WineryUI · Carousel — 轮播。受控用 current + onChange，非受控用 defaultCurrent。
 * 无障碍：region + aria-roledescription，←/→/Home/End 切换，指示器 aria-current，悬停暂停自动播放。
 * Motion 微交互：幻灯片切换时 slide + fade，指示器点动画，surface 档 280ms。
 */
export function Carousel({
  slides = [],
  current: controlledCurrent,
  defaultCurrent = 0,
  onChange,
  autoplay = false,
  interval = 3000,
  loop = true,
  arrows = true,
  indicators = true,
  indicatorPosition = "bottom",
  size = "default",
  label = "轮播",
  className,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [innerCurrent, setInnerCurrent] = useState(defaultCurrent);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  // Out-of-range indexes (stale controlled value, shrinking slide list) clamp instead of crashing.
  const current = useMemo(() => {
    if (count === 0) return 0;
    const raw = controlledCurrent !== undefined ? controlledCurrent : innerCurrent;
    return Math.min(Math.max(raw, 0), count - 1);
  }, [count, controlledCurrent, innerCurrent]);

  // The parent usually passes an inline onChange, so its identity changes on every parent
  // render. Holding it in a ref keeps goTo stable, otherwise the autoplay effect below would
  // clear and rebuild its interval on every parent render and never reach the tick.
  const onChangeRef = useRef(onChange);
  useLayoutEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const goTo = useCallback(
    (index) => {
      if (count === 0) return;
      const next = loop
        ? (index + count) % count
        : Math.min(Math.max(index, 0), count - 1);
      if (controlledCurrent === undefined) setInnerCurrent(next);
      onChangeRef.current?.(next);
    },
    [count, controlledCurrent, loop]
  );

  const prev = useCallback(() => goTo(current - 1), [current, goTo]);
  const next = useCallback(() => goTo(current + 1), [current, goTo]);

  useEffect(() => {
    if (!autoplay || paused || count <= 1) return undefined;
    const timer = setInterval(() => goTo(current + 1), interval);
    return () => clearInterval(timer);
  }, [autoplay, paused, count, current, goTo, interval]);

  const handleKeyDown = (event) => {
    if (event.defaultPrevented) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(count - 1);
    }
  };

  if (count === 0) return null;

  const position = INDICATOR_POSITIONS.includes(indicatorPosition) ? indicatorPosition : "bottom";
  const rootClass = [
    "wui-carousel",
    size !== "default" && `wui-carousel--${size}`,
    position !== "bottom" && `wui-carousel--indicators-${position}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rootClass}
      role="region"
      aria-roledescription="轮播"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      {...rest}
    >
      <div className="wui-carousel__viewport" aria-live="off">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            className="wui-carousel__item"
            role="group"
            aria-roledescription="幻灯片"
            aria-label={`${current + 1} / ${count}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -32 }}
            transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {slides[current]}
          </motion.div>
        </AnimatePresence>
        {arrows ? (
          <>
            <button
              type="button"
              className="wui-carousel__arrow wui-carousel__arrow--prev"
              aria-label="上一张"
              disabled={!loop && current === 0}
              onClick={prev}
            >
              ‹
            </button>
            <button
              type="button"
              className="wui-carousel__arrow wui-carousel__arrow--next"
              aria-label="下一张"
              disabled={!loop && current === count - 1}
              onClick={next}
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      {indicators ? (
        <div className="wui-carousel__indicators" role="group" aria-label="幻灯片选择">
          {slides.map((_, index) => (
            <motion.button
              key={index}
              type="button"
              className={
                "wui-carousel__indicator" + (index === current ? " wui-carousel__indicator--active" : "")
              }
              aria-label={`第 ${index + 1} 张`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => goTo(index)}
              animate={{ scale: index === current ? 1.25 : 1 }}
              transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default Carousel;
