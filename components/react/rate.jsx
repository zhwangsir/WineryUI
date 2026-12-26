import { useRef, useState } from "react";
import "../css/rate.css";

/**
 * WineryUI · Rate — Product Studio。
 * 评分：星形，支持半星、禁用态、键盘导航（← / → / Home / End）。
 * 传 value 时由父级持有分值；不传时用 defaultValue 初始化并由组件持有。
 * 悬停预览按指针所在的半区给出半星 / 整星预览，移出后恢复当前分值。
 */
export function Rate({
  value, defaultValue = 0, onChange, count = 5, allowHalf = false, disabled = false,
  className = "", "aria-label": ariaLabel = "评分", ...rest
}) {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue);
  const [hoverValue, setHoverValue] = useState(null);
  const starRefs = useRef([]);
  const current = controlled ? value : internal;
  const display = hoverValue === null ? current : hoverValue;
  // 焦点星（roving tabindex）与选中星分离：未评分（value=0）时不应有任何星被标记为选中。
  const activeStar = Math.min(count, Math.max(1, Math.ceil(current || 0)));
  const checkedStar = current > 0 ? activeStar : 0;

  const commit = (next) => {
    if (next === current) return;
    if (!controlled) setInternal(next);
    onChange?.(next);
  };

  // 悬停预览值：能测量宽度时按指针落在左 / 右半区给出半星 / 整星；
  // 无法测量时保留当前分值已有的半星状态，避免把半星错误地显示成全亮。
  const previewValue = (star, event) => {
    if (!allowHalf) return star;
    const rect = event?.currentTarget?.getBoundingClientRect?.();
    if (rect && rect.width) {
      const x = typeof event.clientX === "number" ? event.clientX : 0;
      return x - rect.left < rect.width / 2 ? star - 0.5 : star;
    }
    const base = current || 0;
    return base === star - 0.5 ? base : star;
  };

  const handleClick = (star, event) => {
    if (disabled) return;
    let next = star;
    if (allowHalf) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect && rect.width) next = event.clientX - rect.left < rect.width / 2 ? star - 0.5 : star;
    }
    commit(next);
  };

  const handleKeyDown = (event) => {
    if (disabled) return;
    const unit = allowHalf ? 0.5 : 1;
    const base = current || 0;
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = base + unit;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = base - unit;
    if (event.key === "Home") next = allowHalf ? 0.5 : 1;
    if (event.key === "End") next = count;
    if (next === null) return;
    event.preventDefault();
    const clamped = Math.min(count, Math.max(0, next));
    commit(clamped);
    const index = Math.min(count, Math.max(1, Math.ceil(clamped)));
    starRefs.current[index - 1]?.focus();
  };

  return (
    <div
      {...rest}
      className={["wui-rate", disabled ? "wui-rate--disabled" : "", className].filter(Boolean).join(" ")}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {Array.from({ length: count }, (_, index) => index + 1).map((star) => (
        <button
          key={star}
          type="button"
          ref={(node) => { starRefs.current[star - 1] = node; }}
          className={[
            "wui-rate__star",
            star <= display ? "wui-rate__star--active" : "",
            allowHalf && star - 0.5 <= display && star > display ? "wui-rate__star--half" : ""
          ].filter(Boolean).join(" ")}
          onClick={(event) => handleClick(star, event)}
          onMouseEnter={(event) => { if (!disabled) setHoverValue(previewValue(star, event)); }}
          onMouseMove={(event) => { if (!disabled) setHoverValue(previewValue(star, event)); }}
          onMouseLeave={() => { if (!disabled) setHoverValue(null); }}
          onFocus={() => { if (!disabled) setHoverValue(previewValue(star, null)); }}
          onBlur={() => { if (!disabled) setHoverValue(null); }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          tabIndex={star === activeStar ? 0 : -1}
          aria-label={star + " 星"}
          aria-checked={star === checkedStar}
          role="radio"
        >
          ★
        </button>
      ))}
    </div>
  );
}
