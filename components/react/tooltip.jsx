import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/tooltip.css";

/**
 * WineryUI · Tooltip — hover / focus-within 浮现的发丝描边提示。
 * <Tooltip content="提示文字">触发元素</Tooltip>
 * Motion 微交互：出现时 scale + fade，消失时 scale + fade，feedback 档 160ms。
 */
export function Tooltip({ content, children, ...rest }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const feedback = { duration: 0.16, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  return (
    <span
      className="wui-tooltip"
      {...rest}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <AnimatePresence>
        {visible ? (
          <motion.span
            className="wui-tooltip__content"
            role="tooltip"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            transition={reduced ? noAnim : feedback}
            style={{ transformOrigin: "bottom center" }}
          >
            {content}
            <span className="wui-tooltip__arrow" aria-hidden="true"></span>
          </motion.span>
        ) : null}
      </AnimatePresence>
      {children}
    </span>
  );
}

export default Tooltip;
