import { Children } from "react";
import "../css/layout.css";

/**
 * WineryUI · Layout — 布局：Header / Footer / Sider / Content。
 * 对标 antd Layout / Element Plus el-container。Layout 自动检测 Sider 子元素切换 flex 方向。
 */
export function Layout({ children, className, style, ...rest }) {
  const hasSider = Children.toArray(children).some(
    (child) => child?.type?.displayName === "LayoutSider"
  );
  const cls = ["wui-layout", hasSider && "wui-layout--has-sider", className].filter(Boolean).join(" ");
  return (
    <section {...rest} className={cls} style={style}>
      {children}
    </section>
  );
}

export function LayoutHeader({ children, className, style, ...rest }) {
  return (
    <header {...rest} className={["wui-layout__header", className].filter(Boolean).join(" ")} style={style}>
      {children}
    </header>
  );
}

export function LayoutFooter({ children, className, style, ...rest }) {
  return (
    <footer {...rest} className={["wui-layout__footer", className].filter(Boolean).join(" ")} style={style}>
      {children}
    </footer>
  );
}

export function LayoutContent({ children, className, style, ...rest }) {
  return (
    <main {...rest} className={["wui-layout__content", className].filter(Boolean).join(" ")} style={style}>
      {children}
    </main>
  );
}

export function LayoutSider({ children, width = 200, collapsedWidth = 80, collapsed = false, className, style, ...rest }) {
  const cls = ["wui-layout__sider", className].filter(Boolean).join(" ");
  return (
    <aside {...rest} className={cls} style={{ width: collapsed ? collapsedWidth : width, ...style }}>
      {children}
    </aside>
  );
}

LayoutSider.displayName = "LayoutSider";

Layout.Header = LayoutHeader;
Layout.Footer = LayoutFooter;
Layout.Content = LayoutContent;
Layout.Sider = LayoutSider;

export default Layout;
