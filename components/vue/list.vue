<template>
  <div v-bind="$attrs" :class="rootClass">
    <div v-if="header || $slots.header" class="wui-list__header">
      <slot name="header">
        <component :is="header" v-if="isVNode(header)" />
        <template v-else>{{ header }}</template>
      </slot>
    </div>
    <div class="wui-list__body">
      <div v-if="loading" class="wui-list__loading" role="status" aria-live="polite">
        <div v-for="i in 3" :key="i" class="wui-list__skeleton" />
      </div>
      <ul v-else-if="dataSource && dataSource.length" class="wui-list__items" :style="gridStyle">
        <slot name="item" v-for="(entry, index) in dataSource" :key="index" :item="entry" :index="index" />
      </ul>
      <ul v-else-if="$slots.default" class="wui-list__items" :style="gridStyle">
        <slot />
      </ul>
      <div v-else class="wui-list__empty" role="status">
        <slot name="empty">
          <component :is="empty" v-if="isVNode(empty)" />
          <template v-else>{{ empty }}</template>
        </slot>
      </div>
    </div>
    <div v-if="footer || $slots.footer" class="wui-list__footer">
      <slot name="footer">
        <component :is="footer" v-if="isVNode(footer)" />
        <template v-else>{{ footer }}</template>
      </slot>
    </div>
  </div>
</template>
<script setup>
import { computed, isVNode } from "vue";
import "../css/list.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  dataSource: Array,
  bordered: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  size: { type: String, default: "default" },
  header: [String, Object],
  footer: [String, Object],
  split: { type: Boolean, default: true },
  grid: Object,
  empty: { type: [String, Object], default: "暂无数据" },
  itemLayout: { type: String, default: "horizontal" },
  className: { type: String, default: "" },
});

const rootClass = computed(() =>
  [
    "wui-list",
    props.bordered && "wui-list--bordered",
    props.split && "wui-list--split",
    props.size !== "default" && `wui-list--${props.size}`,
    props.grid && "wui-list--grid",
    props.itemLayout === "vertical" && "wui-list--vertical",
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);

const gridStyle = computed(() => {
  if (!props.grid) return undefined;
  const col = typeof props.grid.column === "number" ? props.grid.column : 3;
  const gutter = typeof props.grid.gutter === "number" ? `${props.grid.gutter}px` : props.grid.gutter || "16px";
  return { gridTemplateColumns: `repeat(${col}, minmax(0, 1fr))`, gap: gutter };
});
</script>
