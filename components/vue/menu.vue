<script>
/**
 * 菜单层级控制器：roving tabindex + 方向键导航。
 * 与 React 端 components/react/menu.jsx 的 useMenuLevel 同构；
 * 这里直接操作 DOM 的 tabindex，避免依赖组件树之外的状态同步。
 */
export function createMenuLevel(options = {}) {
  const state = {
    element: null,
    activeElement: null,
    onRequestCloseParent: options.onRequestCloseParent || null,
  };

  // 本层级的直接子项（role=menuitem），子菜单列表是子项的子节点，不会被算进来。
  const items = () => {
    if (!state.element) return [];
    return Array.from(state.element.children).filter(
      (child) => child.getAttribute && child.getAttribute("role") === "menuitem"
    );
  };

  const enabledItems = () => items().filter((item) => item.getAttribute("aria-disabled") !== "true");

  // roving tabindex：焦点项之外一律 tabindex=-1。
  const applyRoving = () => {
    const list = items();
    if (!list.length) return;
    const active =
      list.indexOf(state.activeElement) !== -1 && state.activeElement.getAttribute("aria-disabled") !== "true"
        ? state.activeElement
        : enabledItems()[0] || null;
    state.activeElement = active;
    for (const item of list) item.setAttribute("tabindex", item === active ? "0" : "-1");
  };

  const focusItem = (element) => {
    if (!element) return;
    state.activeElement = element;
    if (typeof element.focus === "function") element.focus();
    applyRoving();
  };

  const moveFocus = (delta) => {
    const list = enabledItems();
    if (!list.length) return;
    const current = list.indexOf(state.activeElement);
    const next =
      current === -1
        ? (delta > 0 ? 0 : list.length - 1)
        : Math.min(Math.max(current + delta, 0), list.length - 1);
    focusItem(list[next]);
  };

  const focusEdge = (edge) => {
    const list = enabledItems();
    if (!list.length) return;
    focusItem(edge === "last" ? list[list.length - 1] : list[0]);
  };

  return {
    setElement: (element) => {
      state.element = element;
    },
    applyRoving,
    moveFocus,
    focusEdge,
    focusItem,
    setActive: (element) => {
      state.activeElement = element;
      applyRoving();
    },
    closeParent: () => {
      if (state.onRequestCloseParent) state.onRequestCloseParent();
    },
  };
}
</script>

<script setup>
import { onMounted, onUpdated, provide, ref } from "vue";
import "../css/menu.css";

defineOptions({ inheritAttrs: false });

defineProps({
  mode: { type: String, default: "vertical" },
  className: { type: String, default: "" },
});

const rootRef = ref(null);
const level = createMenuLevel();
// 同一层级的菜单项通过 inject 拿到控制器，完成注册与键盘导航。
provide("wui-menu-level", level);

onMounted(() => {
  level.setElement(rootRef.value);
  level.applyRoving();
});

onUpdated(() => {
  level.applyRoving();
});
</script>

<template>
  <ul
    ref="rootRef"
    v-bind="$attrs"
    :class="['wui-menu', 'wui-menu--' + mode, className]"
    :role="mode === 'horizontal' ? 'menubar' : 'menu'"
    :aria-orientation="mode === 'horizontal' ? 'horizontal' : 'vertical'"
  >
    <slot />
  </ul>
</template>
