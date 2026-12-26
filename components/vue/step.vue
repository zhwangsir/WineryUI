<script setup>
import { inject, onBeforeUnmount, onMounted, ref } from "vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  title: { type: String, default: "" },
  description: { type: String, default: "" },
  status: { type: String, default: undefined },
  className: { type: String, default: "" },
});

const current = inject("wui-steps-current", () => 0);
const rootRef = ref(null);
const index = ref(-1);

// 序号取决于条目在 DOM 中的位置：子节点插入 / 删除 / 重排后必须重新测量，
// 否则会沿用 onMounted 时算出的旧序号。
const measure = () => {
  const element = rootRef.value;
  if (!element) return;
  let position = 0;
  let node = element.previousElementSibling;
  while (node) {
    if (node.classList.contains("wui-step")) position += 1;
    node = node.previousElementSibling;
  }
  index.value = position;
};

let observer = null;

onMounted(() => {
  measure();
  const parent = rootRef.value?.parentElement;
  if (!parent || typeof MutationObserver === "undefined") return;
  observer = new MutationObserver(measure);
  observer.observe(parent, { childList: true });
});

onBeforeUnmount(() => {
  if (observer) { observer.disconnect(); observer = null; }
});

// 未显式给出 status 时按 current 自动推导。
const resolved = () => {
  if (props.status) return props.status;
  if (index.value < 0) return "wait";
  if (index.value < current()) return "finish";
  if (index.value === current()) return "process";
  return "wait";
};

const indicator = () => {
  const status = resolved();
  if (status === "finish") return "✓";
  if (status === "error") return "×";
  return index.value >= 0 ? String(index.value + 1) : "";
};
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    :class="['wui-step', 'wui-step--' + resolved(), className]"
    role="listitem"
    :aria-current="resolved() === 'process' ? 'step' : undefined"
  >
    <div class="wui-step__indicator" aria-hidden="true">{{ indicator() }}</div>
    <div class="wui-step__content">
      <div v-if="title" class="wui-step__title">{{ title }}</div>
      <div v-if="description" class="wui-step__description">{{ description }}</div>
      <slot />
    </div>
  </div>
</template>
