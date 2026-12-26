import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "../css/segmented.css";

/**
 * WineryUI · Segmented — 分段控制器：滑动指示器。
 * 对标 antd Segmented / Element Plus el-segmented。
 * value + onChange：value 受控（父级提交），未传 value 时由 defaultValue 或首个可用项起步的非受控模式。
 * 指示器位置取自选项的 offsetLeft / offsetWidth，不与容器 padding 耦合；options 变化与窗口缩放后重算。
 * 键盘：←→↑↓ 移动（跳过禁用项）、Home/End 跳到首尾，roving tabindex 只保留一个可聚焦项。
 */
export function Segmented({
  options = [],
  value,
  defaultValue,
  onChange,
  size = "default",
  block = false,
  disabled = false,
  className,
  style,
  ...rest
}) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const containerRef = useRef(null);
  const thumbRef = useRef(null);
  const itemRefs = useRef([]);

  const enabledIndexes = options.reduce((acc, option, index) => {
    if (!option.disabled) acc.push(index);
    return acc;
  }, []);
  const fallbackValue = enabledIndexes.length
    ? options[enabledIndexes[0]].value
    : undefined;
  const requestedValue = (isControlled ? value : innerValue) ?? fallbackValue;
  // 选中值不允许落在禁用项上：value / defaultValue 指向禁用项时回退到第一个可用项，
  // 指示器、高亮类、aria-checked 与 roving tabindex 因此始终指向同一个可用项。
  const currentValue = enabledIndexes.length
    ? options.some((option) => option.value === requestedValue && !option.disabled)
      ? requestedValue
      : fallbackValue
    : undefined;

  const activeIndex = options.findIndex(
    (option) => option.value === currentValue && !option.disabled
  );
  const entryIndex = activeIndex >= 0 ? activeIndex : enabledIndexes[0] ?? -1;

  const updateThumb = useCallback(() => {
    const thumb = thumbRef.current;
    if (!thumb) return;
    const index = options.findIndex((option) => option.value === currentValue);
    const item = index >= 0 ? itemRefs.current[index] : null;
    if (!item) {
      thumb.style.width = "0px";
      thumb.style.transform = "translateX(0)";
      thumb.style.opacity = "0";
      return;
    }
    thumb.style.opacity = "1";
    thumb.style.width = `${item.offsetWidth}px`;
    thumb.style.transform = `translateX(${item.offsetLeft}px)`;
  }, [currentValue, options]);

  useLayoutEffect(() => {
    updateThumb();
  }, [updateThumb]);

  useEffect(() => {
    const handleResize = () => updateThumb();
    window.addEventListener("resize", handleResize);
    let observer = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      observer = new ResizeObserver(handleResize);
      observer.observe(containerRef.current);
    }
    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [updateThumb]);

  const pick = (option) => {
    if (!option || option.disabled || disabled) return;
    if (!isControlled) setInnerValue(option.value);
    onChange?.(option.value);
  };

  const handleKeyDown = (event, index) => {
    if (disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!enabledIndexes.length) return;
    const position = enabledIndexes.indexOf(index);
    let next;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = enabledIndexes[(position + 1 + enabledIndexes.length) % enabledIndexes.length];
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = enabledIndexes[(position - 1 + enabledIndexes.length) % enabledIndexes.length];
        break;
      case "Home":
        next = enabledIndexes[0];
        break;
      case "End":
        next = enabledIndexes[enabledIndexes.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    pick(options[next]);
    itemRefs.current[next]?.focus();
  };

  const cls = [
    "wui-segmented",
    block && "wui-segmented--block",
    size !== "default" && `wui-segmented--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...rest} ref={containerRef} className={cls} style={style} role="radiogroup">
      <div ref={thumbRef} className="wui-segmented__thumb" aria-hidden="true" />
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          ref={(element) => {
            itemRefs.current[index] = element;
          }}
          className={[
            "wui-segmented__item",
            option.value === currentValue && "wui-segmented__item--active",
            option.disabled && "wui-segmented__item--disabled",
          ]
            .filter(Boolean)
            .join(" ")}
          role="radio"
          aria-checked={option.value === currentValue}
          disabled={option.disabled || disabled}
          tabIndex={index === entryIndex ? 0 : -1}
          onClick={() => pick(option)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {option.icon} {option.label}
        </button>
      ))}
    </div>
  );
}

export default Segmented;
