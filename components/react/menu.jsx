import { createContext, useCallback, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import "../css/menu.css";

/**
 * WineryUI · Menu — Product Studio。
 * 垂直/水平菜单：导航项、选中态、禁用态、子菜单。
 * 水平方向使用 menubar 角色，垂直方向使用 menu 角色。
 *
 * 子菜单：label 即触发器，点击或 Enter/Space 切换展开，ArrowRight 展开并进入，
 * ArrowLeft/Escape 收起。open 传入时为受控（以部为准），展开意图经 onOpenChange 回传；
 * 不传时由 defaultOpen 起步并由组件持有。
 * 键盘：同级 roving tabindex（同时只有一项 tabIndex=0），↑↓/Home/End 移动焦点并跳过禁用项；
 * ArrowRight 进入子菜单，ArrowLeft/Escape 退出子菜单并把焦点还给触发器。
 */

const MenuContext = createContext(null);

// 一个菜单层级（menu 或子菜单列表）共用的控制器：roving tabindex + 方向键导航。
function useMenuLevel({ onRequestCloseParent } = {}) {
  const [activeId, setActiveId] = useState(null);
  const [version, setVersion] = useState(0);
  const itemsRef = useRef(new Map());

  const register = useCallback((id, element, disabled) => {
    itemsRef.current.set(id, { id, element, disabled });
    setVersion((value) => value + 1);
    return () => {
      itemsRef.current.delete(id);
      setVersion((value) => value + 1);
    };
  }, []);

  // 注册顺序即挂载顺序，这里再按文档位置排一次，保证与视觉顺序一致。
  const orderedItems = useCallback(() => {
    return [...itemsRef.current.values()].sort((a, b) => {
      if (!a.element || !b.element || a.element === b.element) return 0;
      const position = a.element.compareDocumentPosition(b.element);
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      return 0;
    });
  }, []);

  const enabledItems = useCallback(
    () => orderedItems().filter((item) => !item.disabled),
    [orderedItems]
  );

  // roving tabindex：焦点项之外一律 tabIndex=-1；焦点项失效时回落到第一个可用项。
  useLayoutEffect(() => {
    const enabled = enabledItems();
    if (!enabled.length) {
      if (activeId !== null) setActiveId(null);
      return;
    }
    if (!enabled.some((item) => item.id === activeId)) setActiveId(enabled[0].id);
  }, [activeId, enabledItems, version]);

  const focusItem = useCallback((id) => {
    const entry = itemsRef.current.get(id);
    if (!entry) return;
    setActiveId(id);
    entry.element?.focus?.();
  }, []);

  const moveFocus = useCallback((delta) => {
    const enabled = enabledItems();
    if (!enabled.length) return;
    const current = enabled.findIndex((item) => item.id === activeId);
    const next = current === -1
      ? (delta > 0 ? 0 : enabled.length - 1)
      : Math.min(Math.max(current + delta, 0), enabled.length - 1);
    focusItem(enabled[next].id);
  }, [activeId, enabledItems, focusItem]);

  const focusEdge = useCallback((edge) => {
    const enabled = enabledItems();
    if (!enabled.length) return;
    focusItem(edge === "last" ? enabled[enabled.length - 1].id : enabled[0].id);
  }, [enabledItems, focusItem]);

  const closeParent = useCallback(() => {
    onRequestCloseParent?.();
  }, [onRequestCloseParent]);

  return useMemo(() => ({
    activeId,
    setActiveId,
    register,
    moveFocus,
    focusEdge,
    focusItem,
    closeParent,
  }), [activeId, register, moveFocus, focusEdge, focusItem, closeParent]);
}

export function Menu({ mode = "vertical", className = "", children, ...rest }) {
  const level = useMenuLevel();
  return (
    <MenuContext.Provider value={level}>
      <ul
        {...rest}
        className={["wui-menu", "wui-menu--" + mode, className].filter(Boolean).join(" ")}
        role={mode === "horizontal" ? "menubar" : "menu"}
        aria-orientation={mode === "horizontal" ? "horizontal" : "vertical"}
      >
        {children}
      </ul>
    </MenuContext.Provider>
  );
}

export function MenuItem({
  icon, label, selected = false, disabled = false, onClick,
  className = "", children, ...rest
}) {
  const level = useContext(MenuContext);
  const id = useId();
  const itemRef = useRef(null);
  const register = level?.register;

  useLayoutEffect(() => {
    if (!register || !itemRef.current) return undefined;
    return register(id, itemRef.current, disabled);
  }, [register, id, disabled]);

  const handleKeyDown = (event) => {
    if (!level || disabled) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        level.moveFocus(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        level.moveFocus(-1);
        break;
      case "Home":
        event.preventDefault();
        level.focusEdge("first");
        break;
      case "End":
        event.preventDefault();
        level.focusEdge("last");
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        onClick?.(event);
        break;
      case "ArrowLeft":
      case "Escape":
        // 子菜单层级里：收起父级子菜单并把焦点还给父级触发器。
        event.preventDefault();
        level.closeParent();
        break;
      default:
        break;
    }
  };

  return (
    <li
      {...rest}
      ref={itemRef}
      className={[
        "wui-menu__item",
        selected ? "wui-menu__item--selected" : "",
        disabled ? "wui-menu__item--disabled" : "",
        className
      ].filter(Boolean).join(" ")}
      role="menuitem"
      aria-current={selected ? "true" : undefined}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      onFocus={() => level?.setActiveId(id)}
      onKeyDown={handleKeyDown}
      tabIndex={level ? (level.activeId === id ? 0 : -1) : (disabled ? -1 : 0)}
    >
      {icon ? <span className="wui-menu__icon">{icon}</span> : null}
      <span className="wui-menu__label">{label}</span>
      {children}
    </li>
  );
}

export function MenuSubmenu({
  label, open, defaultOpen = false, onOpenChange, onClick, disabled = false,
  className = "", children, ...rest
}) {
  const parentLevel = useContext(MenuContext);
  const controlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = controlled ? Boolean(open) : innerOpen;
  const id = useId();
  const itemRef = useRef(null);
  const register = parentLevel?.register;

  const setOpen = useCallback((next) => {
    if (!controlled) setInnerOpen(next);
    onOpenChange?.(next);
  }, [controlled, onOpenChange]);

  // 子菜单项按 Escape/ArrowLeft 时收起自己并把焦点还给触发器。
  const requestClose = useCallback(() => {
    setOpen(false);
    itemRef.current?.focus?.();
  }, [setOpen]);

  const childLevel = useMenuLevel({ onRequestCloseParent: requestClose });

  useLayoutEffect(() => {
    if (!register || !itemRef.current) return undefined;
    return register(id, itemRef.current, disabled);
  }, [register, id, disabled]);

  const toggle = () => setOpen(!isOpen);

  const enterSubmenu = () => {
    if (!isOpen) setOpen(true);
    childLevel.focusEdge("first");
  };

  const handleClick = (event) => {
    if (disabled) return;
    // 子项的点击属于子菜单层级，不应回触发父级子菜单。
    if (event.target?.closest?.(".wui-menu__submenu-list")) return;
    toggle();
    onClick?.(event);
  };

  const handleKeyDown = (event) => {
    if (disabled) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    // 子项的按键交给子菜单层级处理。
    if (event.target?.closest?.(".wui-menu__submenu-list")) return;
    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        toggle();
        onClick?.(event);
        break;
      case "ArrowRight":
        event.preventDefault();
        enterSubmenu();
        break;
      case "ArrowDown":
        event.preventDefault();
        if (isOpen) childLevel.focusEdge("first");
        else parentLevel?.moveFocus(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        parentLevel?.moveFocus(-1);
        break;
      case "Home":
        event.preventDefault();
        parentLevel?.focusEdge("first");
        break;
      case "End":
        event.preventDefault();
        parentLevel?.focusEdge("last");
        break;
      case "ArrowLeft":
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      default:
        break;
    }
  };

  return (
    <li
      {...rest}
      ref={itemRef}
      className={[
        "wui-menu__submenu",
        isOpen ? "wui-menu__submenu--open" : "",
        disabled ? "wui-menu__submenu--disabled" : "",
        className
      ].filter(Boolean).join(" ")}
      role="menuitem"
      aria-haspopup="true"
      aria-expanded={isOpen}
      aria-disabled={disabled || undefined}
      onClick={handleClick}
      onFocus={() => parentLevel?.setActiveId(id)}
      onKeyDown={handleKeyDown}
      tabIndex={parentLevel ? (parentLevel.activeId === id ? 0 : -1) : (disabled ? -1 : 0)}
    >
      <span className="wui-menu__label">{label}</span>
      <MenuContext.Provider value={childLevel}>
        <ul className="wui-menu__submenu-list" role="menu">{children}</ul>
      </MenuContext.Provider>
    </li>
  );
}
