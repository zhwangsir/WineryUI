<template>
  <nav
    v-bind="$attrs"
    ref="containerRef"
    :class="['wui-anchor', 'wui-anchor--' + direction, affix ? 'wui-anchor--affix' : '', className]"
    :style="affix ? { ...style, top: offsetTop + 'px' } : style"
    role="navigation"
    aria-label="页面锚点导航"
  >
    <div class="wui-anchor__indicator" :style="indicatorStyle" aria-hidden="true" />
    <div v-for="item in items" :key="item.key" class="wui-anchor__entry">
      <a
        :href="item.href || '#' + item.key"
        :ref="(element) => { linkRefs[item.key] = element; }"
        :class="linkClass(item.key)"
        @click="handleClick($event, item)"
        :aria-current="activeKey === item.key ? 'location' : undefined"
      >{{ item.title }}</a>
      <div v-if="item.children && item.children.length" class="wui-anchor__sub">
        <a
          v-for="child in item.children"
          :key="child.key"
          :href="child.href || '#' + child.key"
          :ref="(element) => { linkRefs[child.key] = element; }"
          :class="linkClass(child.key)"
          @click="handleClick($event, child)"
          :aria-current="activeKey === child.key ? 'location' : undefined"
        >{{ child.title }}</a>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from "vue";
import "../css/anchor.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  items: { type: Array, default: () => [] },
  direction: { type: String, default: "vertical" },
  affix: { type: Boolean, default: false },
  offsetTop: { type: Number, default: 0 },
  targetOffset: { type: Number, default: 0 },
  bounds: { type: Number, default: 5 },
  container: { type: [String, Object, Function], default: null },
  getCurrentAnchor: { type: Function, default: null },
  className: { type: String, default: "" },
});

const emit = defineEmits(["click"]);
const attrs = useAttrs();
const style = computed(() => attrs.style);

const activeKey = ref(props.items[0]?.key ?? "");
const indicatorStyle = ref({});
const containerRef = ref(null);
const linkRefs = {};
let frame = 0;

function resolveTargetId(item) {
  return item.href?.replace(/^#/, "") || item.key;
}

function flattenItems(items) {
  const list = [];
  for (const item of items || []) {
    list.push(item);
    if (item.children && item.children.length) list.push(...item.children);
  }
  return list;
}

function getScrollContainer() {
  const container = props.container;
  if (typeof container === "function") return container();
  if (typeof container === "string") return document.querySelector(container);
  if (container) return container;
  return window;
}

function updateIndicator(key) {
  const activeLink = linkRefs[key];
  const root = containerRef.value;
  if (!activeLink || !root) return;
  const linkRect = activeLink.getBoundingClientRect();
  const rootRect = root.getBoundingClientRect();
  indicatorStyle.value = props.direction === "vertical"
    ? { top: linkRect.top - rootRect.top + "px", height: linkRect.height + "px" }
    : { left: linkRect.left - rootRect.left + "px", width: linkRect.width + "px" };
}

function computeActiveKey() {
  const custom = props.getCurrentAnchor?.();
  if (custom !== undefined && custom !== null) return custom;
  const scrollContainer = getScrollContainer() || window;
  const scrollTop = scrollContainer === window ? window.scrollY : scrollContainer.scrollTop;
  const containerTop = scrollContainer === window ? 0 : scrollContainer.getBoundingClientRect().top;
  let current = props.items[0]?.key ?? "";
  for (const item of flattenItems(props.items)) {
    const element = document.getElementById(resolveTargetId(item));
    if (!element) continue;
    const elementTop = element.getBoundingClientRect().top - containerTop;
    if (elementTop - props.targetOffset <= scrollTop + props.bounds) current = item.key;
  }
  return current;
}

function sync() {
  frame = 0;
  const next = computeActiveKey();
  if (activeKey.value !== next) activeKey.value = next;
  nextTick(() => updateIndicator(next));
}

function scheduleSync() {
  if (frame) return;
  frame = requestAnimationFrame(sync);
}

function linkClass(key) {
  return ["wui-anchor__link", activeKey.value === key ? "wui-anchor__link--active" : ""].filter(Boolean).join(" ");
}

function handleClick(event, item) {
  event.preventDefault();
  emit("click", item, event);
  const element = document.getElementById(resolveTargetId(item));
  if (element) {
    // targetOffset keeps the target this far below the viewport edge after scrolling.
    element.style.scrollMarginTop = props.targetOffset + "px";
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  activeKey.value = item.key;
  nextTick(() => updateIndicator(item.key));
}

onMounted(() => {
  const scrollContainer = getScrollContainer() || window;
  const target = scrollContainer === window ? window : scrollContainer;
  target.addEventListener("scroll", scheduleSync, { passive: true });
  window.addEventListener("resize", scheduleSync);
  scheduleSync();
});

onBeforeUnmount(() => {
  const scrollContainer = getScrollContainer() || window;
  const target = scrollContainer === window ? window : scrollContainer;
  target.removeEventListener("scroll", scheduleSync);
  window.removeEventListener("resize", scheduleSync);
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
});

function containsKey(items, key) {
  return (items || []).some(
    (item) => item.key === key || (item.children || []).some((child) => child.key === key)
  );
}

watch(() => props.items, (items) => {
  if (!containsKey(items, activeKey.value)) activeKey.value = items[0]?.key ?? "";
  nextTick(() => updateIndicator(activeKey.value));
}, { deep: true });
</script>
