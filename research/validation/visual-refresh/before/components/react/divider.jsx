import "../css/divider.css";

/**
 * WineryUI · Divider — editorial 配方：1px /10 发丝线。
 */
export function Divider({ spacing = true }) {
  return <hr className={"wui-divider" + (spacing ? " wui-divider--spaced" : "")} />;
}

export default Divider;
