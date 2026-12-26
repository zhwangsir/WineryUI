import "../css/divider.css";

/**
 * WineryUI · Divider — 1px 发丝线。spacing 支持 boolean（false 无间距）或 small / medium / large / none。
 */
function spacingClasses(spacing) {
  if (spacing === false || spacing === "none") return [];
  if (spacing === "small") return ["wui-divider--spaced", "wui-divider--spaced-small"];
  if (spacing === "large") return ["wui-divider--spaced", "wui-divider--spaced-large"];
  return ["wui-divider--spaced"];
}

export function Divider({ spacing = true, className = "", ...rest }) {
  return (
    <hr
      {...rest}
      className={["wui-divider", ...spacingClasses(spacing), className].filter(Boolean).join(" ")}
    />
  );
}

export default Divider;
