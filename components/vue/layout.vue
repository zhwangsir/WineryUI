<template>
  <section v-bind="$attrs" :class="rootClass()">
    <slot />
  </section>
</template>
<script setup>
import { useSlots } from "vue";
import "../css/layout.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({ className: { type: String, default: "" } });
const slots = useSlots();

// 每次渲染重新检测，避免插槽内容变化后布局方向停留在旧值。
function hasSider() {
  const children = slots.default?.() ?? [];
  return children.some((child) => child?.type?.name === "LayoutSider");
}

function rootClass() {
  return ["wui-layout", hasSider() && "wui-layout--has-sider", props.className].filter(Boolean).join(" ");
}
</script>
