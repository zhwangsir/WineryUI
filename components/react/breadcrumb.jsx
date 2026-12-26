import { Children, cloneElement, createContext, isValidElement, useContext } from "react";
import "../css/breadcrumb.css";

/**
 * WineryUI · Breadcrumb — Product Studio。
 * 面包屑导航：层级路径，最后一项为当前页（aria-current="page"）。
 * 根组件的 separator 作用于全部条目，条目自身的 separator 优先。
 * separator 可传任意字形；"slash" / "arrow" 是命名变体：输出对应的
 * wui-breadcrumb--separator-slash / --separator-arrow 修饰类，字形由 CSS 伪元素绘制
 * （条目同时输出同一字形文本，变体下由 CSS 隐藏，避免重复渲染）。
 * 末项不显示分隔符。
 */
const BreadcrumbContext = createContext({ separator: "/" });

const VARIANT_GLYPHS = { slash: "/", arrow: ">" };

export function Breadcrumb({
  separator = "/", className = "", children,
  "aria-label": ariaLabel = "面包屑导航", ...rest
}) {
  const variant = VARIANT_GLYPHS[separator] ? separator : "";
  const glyph = variant ? VARIANT_GLYPHS[variant] : separator;
  const items = Children.toArray(children);
  const renderedItems = items.map((child, index) =>
    isValidElement(child) ? cloneElement(child, { isLast: index === items.length - 1 }) : child
  );
  return (
    <nav
      {...rest}
      className={[
        "wui-breadcrumb",
        variant ? "wui-breadcrumb--separator-" + variant : "",
        className
      ].filter(Boolean).join(" ")}
      aria-label={ariaLabel}
    >
      <BreadcrumbContext.Provider value={{ separator: glyph }}>
        <ol className="wui-breadcrumb__list">{renderedItems}</ol>
      </BreadcrumbContext.Provider>
    </nav>
  );
}

export function BreadcrumbItem({ href, separator, className = "", isLast = true, children, ...rest }) {
  const context = useContext(BreadcrumbContext);
  const glyph = separator ?? context.separator;
  return (
    <li {...rest} className={["wui-breadcrumb__item", className].filter(Boolean).join(" ")}>
      {href ? (
        <a href={href} className="wui-breadcrumb__link">{children}</a>
      ) : (
        <span className="wui-breadcrumb__current" aria-current={isLast ? "page" : undefined}>{children}</span>
      )}
      {glyph ? (
        <span className="wui-breadcrumb__separator" aria-hidden="true">
          <span className="wui-breadcrumb__separator-text">{glyph}</span>
        </span>
      ) : null}
    </li>
  );
}
