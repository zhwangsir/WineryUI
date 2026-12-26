<script setup>
import { Comment, Text, computed, useSlots } from "vue";
import "../css/row.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  justify: { type: String, default: "start" },
  align: { type: String, default: "stretch" },
  gap: { type: [String, Number], default: "md" },
  wrap: { type: Boolean, default: false },
  weights: { type: Array, default: undefined },
  className: { type: String, default: "" },
});

const slots = useSlots();

const JUSTIFY_CLASS = {
  start: "wui-row--justify-start",
  center: "wui-row--justify-center",
  end: "wui-row--justify-end",
  "space-between": "wui-row--justify-space-between",
  "space-around": "wui-row--justify-space-around",
  "space-evenly": "wui-row--justify-space-evenly",
  stretch: "wui-row--justify-stretch",
};

const ALIGN_CLASS = {
  start: "wui-row--align-start",
  center: "wui-row--align-center",
  end: "wui-row--align-end",
  stretch: "wui-row--align-stretch",
};

const GAP_CLASS = {
  sm: "wui-row--gap-sm",
  md: "wui-row--gap-md",
  lg: "wui-row--gap-lg",
};

const numericGap = computed(() => typeof props.gap === "number");

const rootClass = computed(() =>
  [
    "wui-row",
    JUSTIFY_CLASS[props.justify] ?? JUSTIFY_CLASS.start,
    ALIGN_CLASS[props.align] ?? ALIGN_CLASS.stretch,
    numericGap.value ? "" : GAP_CLASS[props.gap] ?? GAP_CLASS.md,
    props.wrap ? "wui-row--wrap" : "",
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);

// 数字 gap 写进组件局部变量，由 CSS 统一消费，不在样式表里写死像素。
const rootStyle = computed(() =>
  numericGap.value ? { "--wui-row-gap": `${props.gap}px` } : undefined
);

const hasWeights = computed(() => Array.isArray(props.weights));

// 与 React 版一致：过滤注释节点与纯空白文本，只保留真实子元素。
const children = computed(() => {
  const raw = slots.default ? slots.default() : [];
  return raw.filter((child) => {
    if (child.type === Comment) return false;
    if (child.type === Text) return String(child.children ?? "").trim() !== "";
    return true;
  });
});

const itemStyle = (index) => {
  const weight = Number(props.weights?.[index]);
  return { flexGrow: Number.isFinite(weight) ? weight : 0 };
};
</script>

<template>
  <div v-bind="$attrs" :class="rootClass" :style="rootStyle">
    <template v-if="hasWeights">
      <div
        v-for="(child, index) in children"
        :key="index"
        class="wui-row__item"
        :style="itemStyle(index)"
      >
        <component :is="child" />
      </div>
    </template>
    <template v-else>
      <component :is="child" v-for="(child, index) in children" :key="index" />
    </template>
  </div>
</template>
