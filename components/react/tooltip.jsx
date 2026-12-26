import { cloneElement, isValidElement, useId, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/tooltip.css";

const PLACEMENTS = ["top", "bottom", "left", "right"];
const TRANSFORM_ORIGINS = {
  top: "bottom center",
  bottom: "top center",
  left: "right center",
  right: "left center",
};

/**
 * WineryUI · Tooltip — hover / focus-within 浮现的发丝描边提示。
 * <Tooltip content="提示文字">触发元素</Tooltip>
 * Motion 微交互：出现时 scale + fade，消失时 scale + fade，feedback 档 160ms。
 */
export function Tooltip({
  content,
  children,
  placement = "top",
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();
  const resolvedPlacement = PLACEMENTS.includes(placement) ? placement : "top";
  const feedback = { duration: 0.16, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  const trigger = isValidElement(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], visible ? tooltipId : null].filter(Boolean).join(" ") || undefined,
      })
    : children;

  return (
    <span
      {...rest}
      className={["wui-tooltip", className].filter(Boolean).join(" ")}
      onMouseEnter={(event) => { onMouseEnter?.(event); if (!event.defaultPrevented) setVisible(true); }}
      onMouseLeave={(event) => { onMouseLeave?.(event); setVisible(false); }}
      onFocus={(event) => { onFocus?.(event); if (!event.defaultPrevented) setVisible(true); }}
      onBlur={(event) => { onBlur?.(event); setVisible(false); }}
      onKeyDown={(event) => { onKeyDown?.(event); if (event.key === "Escape") setVisible(false); }}
    >
      <AnimatePresence>
        {visible ? (
          <motion.span
            id={tooltipId}
            className={"wui-tooltip__content wui-tooltip__content--" + resolvedPlacement}
            role="tooltip"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            transition={reduced ? noAnim : feedback}
            style={{ transformOrigin: TRANSFORM_ORIGINS[resolvedPlacement] }}
          >
            {content}
            <span className="wui-tooltip__arrow" aria-hidden="true"></span>
          </motion.span>
        ) : null}
      </AnimatePresence>
      {trigger}
    </span>
  );
}

export default Tooltip;
