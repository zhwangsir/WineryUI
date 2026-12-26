<script setup>
import { provide } from "vue";
import "../css/steps.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  current: { type: Number, default: 0 },
  direction: { type: String, default: "horizontal" },
  size: { type: String, default: "default" },
  className: { type: String, default: "" },
});

// 条目通过 getter 读取当前步骤，保持响应式。
provide("wui-steps-current", () => props.current);
</script>

<template>
  <div
    v-bind="$attrs"
    :class="[
      'wui-steps',
      'wui-steps--' + direction,
      size === 'small' ? 'wui-steps--small' : '',
      className
    ]"
    role="list"
  >
    <slot />
  </div>
</template>
