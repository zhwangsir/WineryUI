<script setup>
import { Comment, Text, computed, h, useSlots } from "vue";
import "../css/space.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  direction: { type: String, default: "horizontal" },
  size: { type: [String, Number], default: "sm" },
  align: { type: String, default: "" },
  wrap: { type: Boolean, default: false },
  split: { type: [String, Number, Object], default: null },
  className: { type: String, default: "" },
});

const slots = useSlots();

const ALIGN_CLASS = {
  start: "wui-space--align-start",
  end: "wui-space--align-end",
  center: "wui-space--align-center",
  baseline: "wui-space--align-baseline",
};

const SIZE_CLASS = {
  sm: "wui-space--sm",
  md: "wui-space--md",
  lg: "wui-space--lg",
};

const rootClass = computed(() =>
  [
    "wui-space",
    props.direction === "vertical" ? "wui-space--vertical" : "wui-space--horizontal",
    typeof props.size === "number" ? "" : SIZE_CLASS[props.size] ?? SIZE_CLASS.sm,
    props.align ? ALIGN_CLASS[props.align] ?? "" : "",
    props.wrap ? "wui-space--wrap" : "",
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);

// 数字 size 直接作为 gap 像素值；预设 size 走 CSS 变量。
const rootStyle = computed(() =>
  typeof props.size === "number" ? { gap: `${props.size}px` } : undefined
);

const hasSplit = computed(
  () => props.split !== null && props.split !== undefined && props.split !== false
);

// 交错渲染子节点与分隔元素，保持与 React 版一致的 DOM 顺序。
const items = computed(() => {
  const children = (slots.default ? slots.default() : []).filter((child) => {
    if (child.type === Comment) return false;
    if (child.type === Text) return String(child.children ?? "").trim() !== "";
    return true;
  });
  const list = [];
  children.forEach((child, index) => {
    if (index > 0 && hasSplit.value) {
      list.push(h("span", { class: "wui-space__split", "aria-hidden": "true" }, props.split));
    }
    list.push(child);
  });
  return list;
});
</script>

<template>
  <div v-bind="$attrs" :class="rootClass" :style="rootStyle">
    <component :is="item" v-for="(item, index) in items" :key="index" />
  </div>
</template>
