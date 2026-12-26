import "../css/section-label.css";

/**
 * WineryUI · SectionLabel — editorial「Section Label」配方。
 * 12px 全大写石墨色 + 前置 24px 墨黑横线。
 * size: "small" | "large"；tone: "primary" | "secondary"。
 */
export function SectionLabel({ size = "default", tone, className, children, ...rest }) {
  const cls = [
    "wui-section-label",
    size !== "default" && `wui-section-label--${size}`,
    tone && `wui-section-label--${tone}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span {...rest} className={cls}>
      {children}
    </span>
  );
}

export default SectionLabel;
