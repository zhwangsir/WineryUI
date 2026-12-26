import "../css/skeleton.css";

/**
 * WineryUI · Skeleton — 版面占位块。variant: text / title / circle；width/height 可覆盖。
 * 根节点透传 className / id / data-* 等 rest 属性；style 与 width/height 合并。
 */
export function Skeleton({ variant = "text", width, height, className = "", style, ...rest }) {
  return (
    <span
      {...rest}
      className={["wui-skeleton", "wui-skeleton--" + variant, className].filter(Boolean).join(" ")}
      style={{ width, height, ...style }}
      role="status"
      aria-busy="true"
      aria-label="加载中"
    ></span>
  );
}

export default Skeleton;
