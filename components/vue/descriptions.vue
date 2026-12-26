<template>
  <div v-bind="$attrs" :class="rootClass">
    <div v-if="title || $slots.title || extra || $slots.extra" class="wui-descriptions__header">
      <div v-if="title || $slots.title" class="wui-descriptions__title">
        <slot name="title">
          <component :is="title" v-if="isVNode(title)" />
          <template v-else>{{ title }}</template>
        </slot>
      </div>
      <div v-if="extra || $slots.extra" class="wui-descriptions__extra">
        <slot name="extra">
          <component :is="extra" v-if="isVNode(extra)" />
          <template v-else>{{ extra }}</template>
        </slot>
      </div>
    </div>
    <table class="wui-descriptions__table">
      <tbody>
        <tr v-for="(row, i) in rows()" :key="i">
          <template v-if="items">
            <template v-for="(entry, j) in row" :key="j">
              <td v-if="vertical" :colspan="entry.span" class="wui-descriptions__cell">
                <div class="wui-descriptions__label">
                  <component :is="entry.label" v-if="isVNode(entry.label)" />
                  <template v-else>{{ entry.label }}</template>
                </div>
                <div class="wui-descriptions__content">
                  <component :is="entry.children" v-if="isVNode(entry.children)" />
                  <template v-else>{{ entry.children }}</template>
                </div>
              </td>
              <template v-else>
                <th scope="row" class="wui-descriptions__label">
                  <component :is="entry.label" v-if="isVNode(entry.label)" />
                  <template v-else>{{ entry.label }}</template>
                </th>
                <td class="wui-descriptions__content">
                  <component :is="entry.children" v-if="isVNode(entry.children)" />
                  <template v-else>{{ entry.children }}</template>
                </td>
              </template>
            </template>
          </template>
          <template v-else>
            <component :is="child" v-for="(child, j) in row" :key="j" />
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
import { ref, computed, provide, onMounted, onBeforeUnmount, watch, useSlots, isVNode } from "vue";
import "../css/descriptions.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  title: [String, Object],
  extra: [String, Object],
  bordered: { type: Boolean, default: false },
  column: { type: [Number, Object], default: 3 },
  size: { type: String, default: "default" },
  layout: { type: String, default: "horizontal" },
  items: Array,
  className: { type: String, default: "" },
});

const BREAKPOINTS = { sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1600 };
const ORDER = ["sm", "md", "lg", "xl", "xxl"];

// matchMedia 在 SSR 与部分测试环境并不存在，缺失时退回 xs 列数。
function matchMediaSafe(query) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

function resolveColumn(column) {
  if (typeof column === "number") return Math.max(1, column);
  if (typeof window === "undefined") return Math.max(1, column?.xs ?? 3);
  let result = column?.xs;
  for (const key of ORDER) {
    const mql = matchMediaSafe(`(min-width: ${BREAKPOINTS[key]}px)`);
    if (mql && mql.matches && column?.[key] != null) {
      result = column[key];
    }
  }
  return Math.max(1, result ?? 3);
}

const cols = ref(resolveColumn(props.column));
const slots = useSlots();
const vertical = computed(() => props.layout === "vertical");

provide("wui-descriptions", { vertical, cols });

// 每次渲染重新取插槽，避免 children 变化后仍渲染旧 vnode。
function rows() {
  const source = props.items
    ? props.items
    : (slots.default?.() ?? []).filter((child) => isVNode(child));
  const result = [];
  let current = [];
  let used = 0;
  for (const entry of source) {
    const span = Math.min(entry.span ?? entry.props?.span ?? 1, cols.value);
    if (used + span > cols.value) {
      result.push(current);
      current = [];
      used = 0;
    }
    current.push(props.items ? { ...entry, span } : entry);
    used += span;
  }
  if (current.length) result.push(current);
  return result;
}

const rootClass = computed(() =>
  [
    "wui-descriptions",
    props.bordered && "wui-descriptions--bordered",
    vertical.value && "wui-descriptions--vertical",
    props.size !== "default" && `wui-descriptions--${props.size}`,
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);

let mqls = [];
let update = null;

function teardownColumn() {
  if (update) {
    mqls.forEach((mql) => {
      if (typeof mql.removeEventListener === "function") mql.removeEventListener("change", update);
      else mql.removeListener?.(update);
    });
  }
  mqls = [];
  update = null;
}

function setupColumn() {
  teardownColumn();
  cols.value = resolveColumn(props.column);
  if (typeof props.column === "number" || typeof window === "undefined") return;
  update = () => {
    cols.value = resolveColumn(props.column);
  };
  mqls = ORDER.map((key) => matchMediaSafe(`(min-width: ${BREAKPOINTS[key]}px)`)).filter(Boolean);
  mqls.forEach((mql) => {
    if (typeof mql.addEventListener === "function") mql.addEventListener("change", update);
    else mql.addListener?.(update);
  });
}

onMounted(setupColumn);
onBeforeUnmount(teardownColumn);
watch(() => props.column, setupColumn);
</script>
