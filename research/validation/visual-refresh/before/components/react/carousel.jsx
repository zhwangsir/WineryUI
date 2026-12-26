import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/carousel.css";

/**
 * WineryUI · Carousel — 轮播。受控用 current + onChange，非受控用 defaultCurrent。
 * Motion 微交互：幻灯片切换时 slide + fade，指示器点动画，navigation 档 200ms。
 */
export function Carousel({ slides = [], current: controlledCurrent, defaultCurrent = 0, onChange, autoplay = false, interval = 3000, loop = true, ...rest }) {
  const reduced = useReducedMotion();
  const [innerCurrent, setInnerCurrent] = useState(defaultCurrent);
  const current = controlledCurrent !== undefined ? controlledCurrent : innerCurrent;
  const navigation = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  const timerRef = useRef(null);

  const goTo = useCallback((idx) => {
    const next = loop ? (idx + slides.length) % slides.length : Math.max(0, Math.min(idx, slides.length - 1));
    if (controlledCurrent === undefined) setInnerCurrent(next);
    onChange?.(next);
  }, [slides.length, loop, controlledCurrent, onChange]);

  useEffect(() => {
    if (!autoplay || slides.length <= 1) return;
    timerRef.current = setInterval(() => goTo(current + 1), interval);
    return () => clearInterval(timerRef.current);
  }, [autoplay, interval, current, goTo, slides.length]);

  if (!slides.length) return null;

  return (
    <div className="wui-carousel" {...rest}>
      <div className="wui-carousel__viewport" style={{ position: "relative", overflow: "hidden" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            className="wui-carousel__item"
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -40 }}
            transition={reduced ? noAnim : navigation}
            style={{ position: "absolute", inset: 0 }}
          >
            {slides[current]}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="wui-carousel__indicators" style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 8 }}>
        {slides.map((_, i) => (
          <motion.button
            key={i}
            type="button"
            className={"wui-carousel__indicator" + (i === current ? " wui-carousel__indicator--active" : "")}
            aria-label={"第 " + (i + 1) + " 张"}
            onClick={() => goTo(i)}
            animate={{ scale: i === current ? 1.2 : 1, opacity: i === current ? 1 : 0.5 }}
            transition={reduced ? noAnim : navigation}
            style={{ width: 8, height: 8, borderRadius: "50%", border: "none", cursor: "pointer" }}
          />
        ))}
      </div>
    </div>
  );
}

export default Carousel;
