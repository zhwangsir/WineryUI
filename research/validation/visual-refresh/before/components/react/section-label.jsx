import "../css/section-label.css";

/**
 * WineryUI · SectionLabel — editorial「Section Label」配方。
 * 12px 全大写石墨色 + 前置 24px 墨黑横线。
 */
export function SectionLabel({ children }) {
  return <span className="wui-section-label">{children}</span>;
}

export default SectionLabel;
