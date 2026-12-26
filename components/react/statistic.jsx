import "../css/statistic.css";

/**
 * WineryUI · Statistic — 统计数值：标题 + 前缀 + 值 + 后缀。
 * 对标 antd Statistic。支持 precision、groupSeparator、formatter、loading。
 * 与 antd 一致：precision 未定义时保留原始小数（不四舍五入成整数）；
 * 提供 formatter 时不再预处理，formatter 收到原始值（antd es/statistic/Number.js 同款语义）。
 */
function hasContent(value) {
  return value !== undefined && value !== null && value !== false && value !== "";
}

function formatNumber(value, precision, groupSeparator) {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value !== "number") return String(value);
  let str = String(value);
  if (precision !== undefined && precision !== null) {
    const digits = Number.isFinite(Number(precision)) ? Math.min(20, Math.max(0, Math.trunc(Number(precision)))) : 0;
    str = value.toFixed(digits);
  }
  if (groupSeparator) {
    const [int, dec] = str.split(".");
    const withSep = int.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
    str = dec ? `${withSep}.${dec}` : withSep;
  }
  return str;
}

export function Statistic({
  title,
  value,
  precision,
  prefix,
  suffix,
  valueStyle,
  loading = false,
  formatter,
  groupSeparator = ",",
  className,
  style,
  ...rest
}) {
  const display = formatter ? formatter(value) : formatNumber(value, precision, groupSeparator);

  return (
    <div
      {...rest}
      className={["wui-statistic", loading && "wui-statistic--loading", className].filter(Boolean).join(" ")}
      style={style}
      aria-busy={loading || undefined}
    >
      {hasContent(title) && <div className="wui-statistic__title">{title}</div>}
      <div className="wui-statistic__content">
        {hasContent(prefix) && <span className="wui-statistic__prefix">{prefix}</span>}
        <span className="wui-statistic__value" style={valueStyle}>
          {display}
        </span>
        {hasContent(suffix) && <span className="wui-statistic__suffix">{suffix}</span>}
      </div>
    </div>
  );
}

export default Statistic;
