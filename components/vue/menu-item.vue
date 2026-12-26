<script setup>
import { computed, inject, onMounted, onUpdated, provide, ref } from "vue";
import { createMenuLevel } from "./menu.vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  icon: { type: String, default: "" },
  label: { type: String, default: "" },
  selected: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  // Vue 端用 menu + menu-item 两个文件承载，submenu 对应 React 的 MenuSubmenu。
  submenu: { type: Boolean, default: false },
  // open 传入时为受控（以部为准），展开意图经 update:open / openChange 回传；
  // 不传时由 defaultOpen 起步并由组件持有。
  open: { type: Boolean, default: undefined },
  defaultOpen: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["click", "update:open", "openChange"]);

// 所在层级的控制器（menu.vue 或父级子菜单提供）。
const level = inject("wui-menu-level", null);

const controlled = computed(() => props.open !== undefined);
const innerOpen = ref(props.defaultOpen);
const isOpen = computed(() => (controlled.value ? props.open : innerOpen.value));

const setOpen = (next) => {
  if (!controlled.value) innerOpen.value = next;
  emit("update:open", next);
  emit("openChange", next);
};

const toggle = () => setOpen(!isOpen.value);

const itemRef = ref(null);
const listRef = ref(null);
// 子菜单内的条目属于新的层级：独立一套 roving tabindex 与方向键导航。
const childLevel = createMenuLevel({
  onRequestCloseParent: () => {
    setOpen(false);
    if (itemRef.value && typeof itemRef.value.focus === "function") itemRef.value.focus();
  },
});
if (props.submenu) provide("wui-menu-level", childLevel);

onMounted(() => {
  if (props.submenu) childLevel.setElement(listRef.value);
  childLevel.applyRoving();
});

onUpdated(() => {
  childLevel.applyRoving();
});

const inSubmenuList = (event) =>
  Boolean(
    event.target &&
    typeof event.target.closest === "function" &&
    event.target.closest(".wui-menu__submenu-list")
  );

const handleClick = (event) => {
  if (props.disabled) return;
  if (props.submenu) {
    // 子项的点击属于子菜单层级，不应回触发父级子菜单。
    if (inSubmenuList(event)) return;
    toggle();
  }
  emit("click", event);
};

const handleKeyDown = (event) => {
  if (props.disabled) return;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  // 子项的按键交给子菜单层级处理。
  if (props.submenu && inSubmenuList(event)) return;
  switch (event.key) {
    case "Enter":
    case " ":
      event.preventDefault();
      if (props.submenu) toggle();
      emit("click", event);
      break;
    case "ArrowRight":
      if (props.submenu) {
        event.preventDefault();
        if (!isOpen.value) setOpen(true);
        childLevel.focusEdge("first");
      }
      break;
    case "ArrowDown":
      event.preventDefault();
      if (props.submenu && isOpen.value) childLevel.focusEdge("first");
      else if (level) level.moveFocus(1);
      break;
    case "ArrowUp":
      event.preventDefault();
      if (level) level.moveFocus(-1);
      break;
    case "Home":
      event.preventDefault();
      if (level) level.focusEdge("first");
      break;
    case "End":
      event.preventDefault();
      if (level) level.focusEdge("last");
      break;
    case "ArrowLeft":
    case "Escape":
      if (props.submenu) {
        if (isOpen.value) {
          event.preventDefault();
          setOpen(false);
        }
      } else {
        // 子菜单层级里：收起父级子菜单并把焦点还给父级触发器。
        event.preventDefault();
        if (level) level.closeParent();
      }
      break;
    default:
      break;
  }
};

const handleFocus = (event) => {
  if (level && event.currentTarget) level.setActive(event.currentTarget);
};
</script>

<template>
  <li
    v-if="submenu"
    ref="itemRef"
    v-bind="$attrs"
    :class="[
      'wui-menu__submenu',
      isOpen ? 'wui-menu__submenu--open' : '',
      disabled ? 'wui-menu__submenu--disabled' : '',
      className
    ]"
    role="menuitem"
    aria-haspopup="true"
    :aria-expanded="isOpen"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="handleClick"
    @keydown="handleKeyDown"
    @focus="handleFocus"
  >
    <span class="wui-menu__label">{{ label }}</span>
    <ul ref="listRef" class="wui-menu__submenu-list" role="menu"><slot /></ul>
  </li>
  <li
    v-else
    ref="itemRef"
    v-bind="$attrs"
    :class="[
      'wui-menu__item',
      selected ? 'wui-menu__item--selected' : '',
      disabled ? 'wui-menu__item--disabled' : '',
      className
    ]"
    role="menuitem"
    :aria-current="selected ? 'true' : undefined"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="handleClick"
    @keydown="handleKeyDown"
    @focus="handleFocus"
  >
    <span v-if="icon" class="wui-menu__icon">{{ icon }}</span>
    <span class="wui-menu__label">{{ label }}</span>
    <slot />
  </li>
</template>
