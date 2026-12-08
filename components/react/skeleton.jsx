import "../css/skeleton.css";

/**
 * WineryUI · Skeleton — 版面占位块。variant: text / title / circle；width/height 可覆盖。
 */
export function Skeleton({ variant = "text", width, height }) {
  return (
    <span
      className={"wui-skeleton wui-skeleton--" + variant}
      style={{ width, height }}
      aria-hidden="true"
    ></span>
  );
}

export default Skeleton;
